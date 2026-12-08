
import {
    saveOfflineRequest,
    getOfflineRequests,
    deleteOfflineRequest,
    updateOfflineRequest,
    getLocalData,
    saveCompletedRequest,
    getCompletedRequest
} from "./localStorage.js";

import {canTransmitField} from "./privacyPolicy.js";
import {minimizeData} from "./minimizer.js";
import {getConsent,clearConsent} from "./consentManager.js";
import {getTaskCapability} from "./taskRegistry.js";
import {reconstructResult} from "./reconstructor.js";

let isSyncing=false;

function isOnline() {
    return typeof navigator!=="undefined" && navigator.onLine;
}

function validateRequestId(requestId) {
    if(typeof requestId!=="string" || !requestId.trim()) {
        throw new Error("Invalid request ID");
    }
}

function validateCapability(capability) {
    if(
        !capability ||
        typeof capability!=="object" ||
        !Array.isArray(capability.requiredFields) ||
        typeof capability.endpoint!=="string" ||
        !capability.endpoint.trim()
    ) {
        throw new Error("Invalid task capability");
    }

    if(!capability.requiredFields.every(
        field=>typeof field==="string" && field.trim()
    )) {
        throw new Error("Invalid required fields");
    }
}

function createOfflineRequest(
    task,
    data,
    localRecordId=null,
    requestId=crypto.randomUUID()
) {
    if(typeof task!=="string" || !task.trim()) {
        throw new Error("Invalid task");
    }

    validateRequestId(requestId);

    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Invalid offline data");
    }

    if(
        localRecordId!==null &&
        typeof localRecordId!=="string"
    ) {
        throw new Error("Invalid local record ID");
    }

    return {
        id:requestId,
        task,
        data,
        localRecordId,
        createdAt:new Date().toISOString(),
        status:"PENDING"
    };
}

function validateRemoteData(data,capability) {
    validateCapability(capability);

    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Invalid remote request data");
    }

    const allowedFields=capability.requiredFields.filter(
        field=>canTransmitField(field)
    );

    const invalidFields=Object.keys(data).filter(
        field=>!allowedFields.includes(field)
    );

    if(invalidFields.length>0) {
        throw new Error("Unapproved fields in remote request");
    }

    return minimizeData(data,Object.keys(data));
}

function validateStoredRequest(request) {
    if(!request || typeof request!=="object" || Array.isArray(request)) {
        throw new Error("Invalid stored request");
    }

    validateRequestId(request.id);

    if(typeof request.task!=="string" || !request.task.trim()) {
        throw new Error("Invalid stored task");
    }

    if(request.status!=="PENDING") {
        throw new Error("Invalid request status");
    }

    if(
        request.localRecordId!==null &&
        request.localRecordId!==undefined &&
        typeof request.localRecordId!=="string"
    ) {
        throw new Error("Invalid local record ID");
    }
}

async function queueRemoteRequest(
    task,
    data,
    localRecordId=null,
    requestId=crypto.randomUUID()
) {
    const capability=getTaskCapability(task);

    if(!capability.offlineAllowed) {
        throw new Error("Offline execution not allowed for this task");
    }

    if(!getConsent(requestId,task)) {
        throw new Error("Consent required before offline queuing");
    }

    const safeData=validateRemoteData(data,capability);

    if(!getConsent(requestId,task)) {
        throw new Error("Consent is no longer available");
    }

    const request=createOfflineRequest(
        task,
        safeData,
        localRecordId,
        requestId
    );

    await saveOfflineRequest(request);

    return request;
}

async function processOfflineQueue() {
    if(isSyncing || !isOnline()) return;

    isSyncing=true;

    try {
        const requests=await getOfflineRequests();

        for(const request of requests) {
            if(request?.status!=="PENDING") {
                continue;
            }

            try {
                validateStoredRequest(request);

                const capability=getTaskCapability(request.task);

                if(!capability.offlineAllowed) {
                    console.log("Offline request not permitted:",request.id);
                    continue;
                }

                if(!getConsent(request.id,request.task)) {
                    console.log("Offline request requires consent:",request.id);
                    continue;
                }

                const safeData=validateRemoteData(
                    request.data,
                    capability
                );

                if(!isOnline()) break;

                if(!getConsent(request.id,request.task)) {
                    console.log("Consent unavailable:",request.id);
                    continue;
                }

                let response;

                try {
                    response=await fetch(capability.endpoint,{
                        method:"POST",
                        headers:{
                            "Content-Type":"application/json",
                            "x-request-id":request.id
                        },
                        body:JSON.stringify(safeData)
                    });
                } catch(error) {
                    console.log(
                        "Network failure. Request remains pending:",
                        request.id
                    );
                    continue;
                }

                if(!response.ok) {
                    if(response.status===400 || response.status===409) {
                        const status=response.status===409
                            ? "CONFLICT"
                            : "FAILED";

                        await updateOfflineRequest(request.id,{
                            status,
                            error:status==="CONFLICT"
                                ? "Request ID conflict"
                                : "Server rejected the request",
                            failedAt:new Date().toISOString()
                        });

                        clearConsent(request.id,request.task);

                        console.log(
                            "Offline request rejected:",
                            request.id,
                            status
                        );
                    } else {
                        console.log(
                            "Temporary server failure. Request remains pending:",
                            request.id,
                            response.status
                        );
                    }

                    continue;
                }

                const remoteResult=await response.json();

                if(
                    !remoteResult ||
                    typeof remoteResult!=="object" ||
                    Array.isArray(remoteResult)
                ) {
                    throw new Error("Invalid server response");
                }

                let finalResult=remoteResult;

                if(request.localRecordId) {
                    const localData=await getLocalData(
                        request.localRecordId
                    );

                    finalResult=reconstructResult(
                        localData || {},
                        remoteResult,
                        Object.keys(localData || {})
                    );
                }

                const existingResult=await getCompletedRequest(request.id);

                if(!existingResult) {
                    await saveCompletedRequest(
                        request.id,
                        finalResult
                    );
                }

                await deleteOfflineRequest(request.id);
                clearConsent(request.id,request.task);

                console.log("Offline request completed:",request.id);

            } catch(error) {
                console.log(
                    "Offline request remains pending:",
                    request.id,
                    error.message
                );
            }
        }

    } catch(error) {
        console.log("Offline synchronization failed:",error.message);

    } finally {
        isSyncing=false;
    }
}

function startOfflineSync() {
    if(typeof window!=="undefined") {
        window.addEventListener("online",processOfflineQueue);
    }

    if(isOnline()) {
        processOfflineQueue();
    }
}

async function retrieveOfflineResult(requestId) {
    validateRequestId(requestId);

    const result=await getCompletedRequest(requestId);

    if(result) {
        return {
            status:result.status,
            result:result.result
        };
    }

    const requests=await getOfflineRequests();
    const request=requests.find(item=>item.id===requestId);

    if(request) {
        return {
            status:request.status,
            result:null,
            error:request.error || null
        };
    }

    return {
        status:"NOT_FOUND",
        result:null
    };
}

export {
    isOnline,
    createOfflineRequest,
    queueRemoteRequest,
    processOfflineQueue,
    startOfflineSync,
    retrieveOfflineResult
};
