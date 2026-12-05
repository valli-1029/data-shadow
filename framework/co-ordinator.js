
import {analyzeData} from "./analyzer.js";
import {minimizeData} from "./minimizer.js";
import {executeLocally} from "./localExecutor.js";
import {reconstructResult} from "./reconstructor.js";
import {saveLocalData,getLocalData} from "./localStorage.js";
import {isOnline,queueRemoteRequest,startOfflineSync} from "./offlineManager.js";
import {getTaskCapability} from "./taskRegistry.js";
import {logAuditEvent} from "./auditLogger.js";
import {getConsent,clearConsent} from "./consentManager.js";
import {canTransmitField} from "./privacyPolicy.js";

console.log("Coordinator started");

async function executeDataShadow(data,task,requestId=crypto.randomUUID()) {

    const capability=getTaskCapability(task);

    await logAuditEvent("TASK_STARTED",{
        task:task,
        requestId:requestId
    });

    const analysis=analyzeData(data,capability.requiredFields);

    console.log("Task:",task);
    console.log("Required fields:",capability.requiredFields);
    console.log("Decision:",analysis.decision);

    const decision=analysis.decision;

    if(decision.reviewFields.length>0) {
        await logAuditEvent("EXECUTION_BLOCKED_REVIEW_REQUIRED",{
            task:task,
            fields:decision.reviewFields,
            requestId:requestId
        });

        return {
            status:"BLOCKED",
            reason:"Privacy review required",
            fields:decision.reviewFields
        };
    }

    await logAuditEvent("EXECUTION_DECISION",{
        task:task,
        execution:decision.execution,
        localFields:decision.localFields,
        remoteFields:decision.remoteFields,
        requestId:requestId
    });

    if(!capability.allowedExecution.includes(decision.execution)) {
        throw new Error("Execution type not allowed for this task");
    }

    const localData={};

    for(const field of decision.localFields) {
        if(Object.hasOwn(data,field)) {
            localData[field]=data[field];
        }
    }

    let recordId=null;

    if(Object.keys(localData).length>0) {
        recordId=crypto.randomUUID();
        await saveLocalData(recordId,localData);
    }

    if(decision.execution==="LOCAL") {

        const result=executeLocally(data,task);

        await logAuditEvent("LOCAL_EXECUTION_COMPLETED",{
            task:task,
            status:"SUCCESS"
        });

        const storedLocalData=recordId
            ? await getLocalData(recordId)
            : {};

        return {
            classification:analysis.classification,
            decision:decision,
            localRecordId:recordId,
            localContext:storedLocalData,
            result:result
        };
    }

    if(decision.execution==="REMOTE" || decision.execution==="HYBRID") {
console.log("CHECKING CONSENT:",requestId);
console.log("CONSENT STATUS:",getConsent(requestId));
        if(!getConsent(requestId)) {
            return {
                status:"CONSENT_REQUIRED",
                task:task,
                requestId:requestId,
                message:"User consent is required before remote execution"
            };
        }
    }

    const minimizedData=minimizeData(
        data,
        decision.remoteFields
    );

    console.log("Minimized data:",minimizedData);

    for(const field of Object.keys(minimizedData)) {
        if(!canTransmitField(field)) {
            throw new Error("Security violation: "+field+" cannot be transmitted");
        }
    }

    await logAuditEvent("DATA_MINIMIZED",{
        task:task,
        transmittedFields:Object.keys(minimizedData),
        requestId:requestId
    });

    if(!isOnline()) {

        const queuedRequest=await queueRemoteRequest(
            task,
            minimizedData,
            recordId,
            requestId
        );

        return {
            classification:analysis.classification,
            decision:decision,
            localRecordId:recordId,
            transmittedData:null,
            queuedRequest:queuedRequest,
            status:"QUEUED_OFFLINE"
        };
    }

    try {

        console.log("Sending remote request");
console.log("ABOUT TO SEND REQUEST");
console.log("Endpoint:",capability.endpoint);
console.log("Payload:",minimizedData);
        const response=await fetch(capability.endpoint,{
            method:"POST",
            headers:{
                "Content-Type":"application/json",
                "x-request-id":requestId
            },
            body:JSON.stringify(minimizedData)
        });
console.log("RESPONSE RECEIVED:",response.status);
        if(!response.ok) {
            const errorData=await response.json().catch(()=>({}));

            throw new Error(
                errorData.error || "Server error: "+response.status
            );
        }

        const remoteResult=await response.json();

        await logAuditEvent("REMOTE_EXECUTION_COMPLETED",{
            task:task,
            status:"SUCCESS",
            requestId:requestId
        });

        let finalResult=remoteResult;

        if(decision.execution==="HYBRID") {

            const storedLocalData=await getLocalData(recordId);

            finalResult=reconstructResult(
                storedLocalData,
                remoteResult,
                Object.keys(storedLocalData || {})
            );
        }

        clearConsent(requestId);

        return {
            classification:analysis.classification,
            decision:decision,
            localRecordId:recordId,
            transmittedData:minimizedData,
            result:finalResult,
            status:"SUCCESS"
        };

    } catch(error) {

        if(error instanceof TypeError) {

            const queuedRequest=await queueRemoteRequest(
                task,
                minimizedData,
                recordId,
                requestId
            );

            await logAuditEvent("REQUEST_QUEUED",{
                task:task,
                requestId:requestId,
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

        clearConsent(requestId);

        await logAuditEvent("EXECUTION_FAILED",{
            task:task,
            requestId:requestId,
            error:error.message
        });

        throw error;
    }
}

startOfflineSync();

export {executeDataShadow};
