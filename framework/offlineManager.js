
import {
    saveOfflineRequest,
    getOfflineRequests,
    deleteOfflineRequest,
    getLocalData,
    saveCompletedRequest,
    getCompletedRequest
} from "./localStorage.js";

import { canTransmitField } from "./privacyPolicy.js";
import { getConsent, clearConsent } from "./consentManager.js";
import { getTaskCapability } from "./taskRegistry.js";
import { reconstructResult } from "./reconstructor.js";

let isSyncing = false;

function isOnline() {
    return navigator.onLine;
}

function createOfflineRequest(task, data, localRecordId, requestId = crypto.randomUUID()) {
    return {
        id: requestId,
        task: task,
        data: data,
        localRecordId: localRecordId,
        createdAt: new Date().toISOString(),
        status: "PENDING"
    };
}


async function queueRemoteRequest(task, data, localRecordId = null, requestId = crypto.randomUUID()) {

    const capability = getTaskCapability(task);

    if (!capability.offlineAllowed) {
        throw new Error("Offline execution not allowed for this task");
    }

    if (!getConsent(requestId)) {
        throw new Error("Consent required before offline queuing");
    }

    for (const field of Object.keys(data)) {
        if (!canTransmitField(field)) {
            throw new Error("Offline queue blocked by privacy policy: " + field);
        }
    }

    const request = createOfflineRequest(
        task,
        data,
        localRecordId,
        requestId
    );

    await saveOfflineRequest(request);

    return request;
}


async function processOfflineQueue() {

    if (isSyncing) return;

    isSyncing = true;

    try {

        if (!isOnline()) {
            return;
        }

        const requests = await getOfflineRequests();

        for (const request of requests) {

            try {

                const capability = getTaskCapability(request.task);

                if (!capability.offlineAllowed) {
                    continue;
                }

                if (!getConsent(request.id)) {
                    console.log("Offline request blocked: consent unavailable", request.id);
                    continue;
                }

               
let policyBlocked = false;

for (const field of Object.keys(request.data)) {
    if (!canTransmitField(field)) {
        console.log("Offline request blocked by privacy policy:", field);
        policyBlocked = true;
        break;
    }
}

if (policyBlocked) {
    continue;
}


                const response = await fetch(capability.endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-request-id": request.id
                    },
                    body: JSON.stringify(request.data)
                });

                if (!response.ok) {
                    console.log("Server rejected request:", request.id, response.status);
                    continue;
                }

                const remoteResult = await response.json();

                let finalResult = remoteResult;

                if (request.localRecordId) {

                    const localData = await getLocalData(request.localRecordId);

                    finalResult = reconstructResult(
                        localData,
                        remoteResult,
                        Object.keys(localData || {})
                    );
                }

                await saveCompletedRequest(request.id, finalResult);

                await deleteOfflineRequest(request.id);

                clearConsent(request.id);

                console.log("Offline request completed:", request.id, finalResult);

            } catch (error) {

                console.log("Request still pending:", request.id, error);
            }
        }

    } catch (error) {

        console.log("Offline synchronization failed:", error);

    } finally {

        isSyncing = false;
    }
}

function startOfflineSync() {
if(typeof window!=="undefined") {
    window.addEventListener("online",processOfflineQueue);
}

    if (isOnline()) {
        processOfflineQueue();
    }
}

async function retrieveOfflineResult(requestId) {

    const result = await getCompletedRequest(requestId);

    if (!result) {
        return {
            status: "PENDING",
            result: null
        };
    }

    return {
        status: result.status,
        result: result.result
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
