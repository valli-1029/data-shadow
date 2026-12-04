
import {
    saveOfflineRequest,
    getOfflineRequests,
    deleteOfflineRequest,
    getLocalData,
    saveCompletedRequest,
    getCompletedRequest
} from "./localStorage.js";

import { getTaskCapability } from "./taskRegistry.js";
import { reconstructResult } from "./reconstructor.js";

function isOnline() {
    return navigator.onLine;
}

function createOfflineRequest(task, data, localRecordId) {
    return {
        id: crypto.randomUUID(),
        task: task,
        data: data,
        localRecordId: localRecordId,
        createdAt: new Date().toISOString(),
        status: "PENDING"
    };
}

async function queueRemoteRequest(task, data, localRecordId = null) {

    const capability = getTaskCapability(task);

    if (!capability.offlineAllowed) {
        throw new Error("Offline execution not allowed for this task");
    }

    const request = createOfflineRequest(task, data, localRecordId);

    await saveOfflineRequest(request);

    return request;
}

async function processOfflineQueue() {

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

            const response = await fetch(capability.endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(request.data)
            });

            if (!response.ok) {
    console.log(
        "Server rejected request:",
        request.id,
        response.status
    );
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

            await saveCompletedRequest(
                request.id,
                finalResult
            );

            await deleteOfflineRequest(request.id);

            console.log("Offline request completed:", request.id, finalResult);

        }
       catch (error) {
    console.log("Request still pending:",request.id,error);

    console.log("Offline sync failed:",{
        requestId:request.id,
        task:request.task,
        timestamp:new Date().toISOString()
    });
}
    }
}

function startOfflineSync() {
    window.addEventListener("online", processOfflineQueue);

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
