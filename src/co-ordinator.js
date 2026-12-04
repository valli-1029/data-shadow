
import { analyzeData } from "./index.js";
import { minimizeData } from "./minimizer.js";
import { executeLocally } from "./localExecutor.js";
import { reconstructResult } from "./reconstructor.js";
import { saveLocalData, getLocalData } from "./localStorage.js";
import { isOnline, queueRemoteRequest, startOfflineSync } from "./offlineManager.js";
import { getTaskCapability } from "./taskRegistry.js";
import { logAuditEvent } from "./auditLogger.js";
import {getConsent} from "./consentManager.js";

async function executeDataShadow(data, task) {

    const capability = getTaskCapability(task);
    await logAuditEvent("TASK_STARTED", {
        task: task
    });

    const analysis = analyzeData(
        data,
        capability.requiredFields
    );

    console.log("Task:", task);
    console.log("Required fields:", capability.requiredFields);
    console.log("Decision:", analysis.decision);

    const decision = analysis.decision;
    await logAuditEvent("EXECUTION_DECISION", {
        task: task,
        execution: decision.execution,
        localFields: decision.localFields,
        remoteFields: decision.remoteFields
    });

    if (!capability.allowedExecution.includes(decision.execution)) {
        throw new Error("Execution type not allowed for this task");
    }

    const localData = {};

    for (const field of decision.localFields) {
        if (Object.hasOwn(data, field)) {
            localData[field] = data[field];
        }
    }

    let recordId = null;

    if (Object.keys(localData).length > 0) {
        recordId = crypto.randomUUID();
        await saveLocalData(recordId, localData);
    }

    if (decision.execution === "LOCAL") {

        const result = executeLocally(data, task);
        await logAuditEvent("LOCAL_EXECUTION_COMPLETED", {
            task: task,
            status: "SUCCESS"
        });

        const storedLocalData = await getLocalData(recordId);

        return {
            classification: analysis.classification,
            decision: decision,
            localRecordId: recordId,
            localContext: storedLocalData,
            result: result
        };
    }
    if(decision.execution==="REMOTE" || decision.execution==="HYBRID") {

    if(!getConsent(task)) {
        return {
            status:"CONSENT_REQUIRED",
            task:task,
            message:"User consent is required before remote execution"
        };
    }
}
    const minimizedData = minimizeData(
        data,
        decision.remoteFields
    );
    await logAuditEvent("DATA_MINIMIZED", {
        task: task,
        transmittedFields: Object.keys(minimizedData)
    });

    if (!isOnline()) {

        const queuedRequest = await queueRemoteRequest(
            task,
            minimizedData,
            recordId
        );


        return {
            classification: analysis.classification,
            decision: decision,
            localRecordId: recordId,
            transmittedData: null,
            queuedRequest: queuedRequest,
            status: "QUEUED_OFFLINE"
        };
    }

    try {

        const response = await fetch(capability.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(minimizedData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            throw new Error(
                errorData.error || "Server error: " + response.status
            );
        }

        const remoteResult = await response.json();
        await logAuditEvent("REMOTE_EXECUTION_COMPLETED", {
            task: task,
            status: "SUCCESS"
        });

        let finalResult = remoteResult;

        if (decision.execution === "HYBRID") {

            const storedLocalData = await getLocalData(recordId);

            finalResult = reconstructResult(
                storedLocalData,
                remoteResult,
                Object.keys(storedLocalData)
            );
        }

        return {
            classification: analysis.classification,
            decision: decision,
            localRecordId: recordId,
            transmittedData: minimizedData,
            result: finalResult,
            status: "SUCCESS"
        };

    }
   catch (error) {

    if (error instanceof TypeError) {

        const queuedRequest = await queueRemoteRequest(
            task,
            minimizedData,
            recordId
        );

        await logAuditEvent("REQUEST_QUEUED",{
            task:task,
            requestId:queuedRequest.id,
            reason:"NETWORK_FAILURE"
        });

        return {
            classification:analysis.classification,
            decision:decision,
            localRecordId:recordId,
            transmittedData:null,
            queuedRequest:queuedRequest,
            status:"QUEUED_OFFLINE"
        };
    }

    await logAuditEvent("EXECUTION_FAILED",{
        task:task,
        error:error.message
    });

    throw error;
}
}

startOfflineSync();

export { executeDataShadow };
