import {executeDataShadow} from "../framework/co-ordinator.js";
import {retrieveOfflineResult,queueRemoteRequest} from "../framework/offlineManager.js";
import {logAuditEvent,getAuditLogs} from "../framework/auditLogger.js";
import {setConsent,getConsent} from "../framework/consentManager.js";
import {getAvailableTasks,registerTask,validateTaskData} from "../framework/taskRegistry.js";
import {
    registerPrivacyPolicy,
    getPrivacyPolicy
} from "../framework/privacyPolicy.js";
import { reconstructResult } from "../framework/reconstructor.js";
import { analyzeData } from "../framework/analyzer.js";
import {
    getOfflineRequests,
    getCompletedRequest,
    getLocalData,
    getAllCompletedRequests
} from "../framework/localStorage.js";
import {decideExecution} from "../framework/decisionEngine.js";
import { processOfflineQueue } from "../framework/offlineManager.js";
const form=document.getElementById("dataForm");
const output=document.getElementById("output");

const consentSection=document.getElementById("consentSection");
const consentMessage=document.getElementById("consentMessage");
const allowButton=document.getElementById("allowConsent");
const denyButton=document.getElementById("denyConsent");

let pendingData=null;
let pendingTask=null;
let pendingRequestId=null;
let pendingOfflineRequest=null;
window.decideExecution=decideExecution;
window.getOfflineRequests=getOfflineRequests;
window.queueRemoteRequest=queueRemoteRequest;
window.getLocalData=getLocalData;
window.getConsent=getConsent;
window.retrieveOfflineResult=retrieveOfflineResult;
window.getAuditLogs=getAuditLogs;
window.executeDataShadow=executeDataShadow;
window.setConsent=setConsent;
window.getCompletedRequest=getCompletedRequest;
window.getAllCompletedRequests=getAllCompletedRequests;
window.runTask=runTask;
window.getAvailableTasks=getAvailableTasks;
window.registerTask=registerTask;
window.registerPrivacyPolicy=registerPrivacyPolicy;
window.getPrivacyPolicy=getPrivacyPolicy;
window.reconstructResult=reconstructResult;
window.analyzeData=analyzeData;
window.getAuditLogs=getAuditLogs;
window.logAuditEvent=logAuditEvent;
window.validateTaskData=validateTaskData;
window.processOfflineQueue=processOfflineQueue;

async function runTask(data,task,requestId) {

    const result=await executeDataShadow(data,task,requestId);
window.lastTaskResult=result;
console.log("LAST TASK RESULT:",result);
    if(result.status==="CONSENT_REQUIRED") {

        pendingData=data;
        pendingTask=task;
        pendingRequestId=requestId;

        consentMessage.textContent=result.message;
        consentSection.style.display="block";

        output.textContent="Waiting for your consent.";

        return;
    }

    output.textContent=JSON.stringify(result,null,2);
}

async function requestOfflineConsent() {

    const requests=await getOfflineRequests();

const pendingRequest=requests.find(
    request=>!getConsent(request.id,request.task)
);
    if(!pendingRequest) {
        return;
    }

    pendingOfflineRequest=pendingRequest;

    pendingTask=pendingRequest.task;
    pendingRequestId=pendingRequest.id;

    consentMessage.textContent=
        "This offline request is waiting to be sent to the server. Do you approve remote processing?";

    consentSection.style.display="block";

    output.textContent="An offline request needs your consent.";
}

form.addEventListener("submit",async function(event) {

    event.preventDefault();

    const name=document.getElementById("name").value;
    const email=document.getElementById("email").value;

    const marks=document.getElementById("marks").value
        .split(",")
        .map(Number);

    if(marks.length===0 || !marks.every(mark=>Number.isFinite(mark))) {
        output.textContent="Please enter valid marks.";
        return;
    }

    const userData={
        name:name,
        email:email,
        marks:marks,
        department:"CSE",
        semester:5,
        studentNotes:"Interested in web development"
    };

    output.textContent="Analyzing data...";

    try {
        const requestId=crypto.randomUUID();
        await runTask(userData,"calculate_average",requestId);
    }
    catch(error) {
        output.textContent="Error: "+error.message;
    }
});


allowButton.addEventListener("click",async function() {

    if(pendingOfflineRequest) {

        const request=pendingOfflineRequest;

setConsent(request.id,request.task,true);
        await logAuditEvent("CONSENT_GRANTED",{
            task:request.task,
            requestId:request.id,
            source:"OFFLINE_QUEUE"
        });

        pendingOfflineRequest=null;
        pendingTask=null;
        pendingRequestId=null;

        consentSection.style.display="none";

        output.textContent="Consent granted. Synchronizing offline requests...";

        window.dispatchEvent(new Event("online"));

        return;
    }

    if(!pendingData || !pendingTask || !pendingRequestId) {
        return;
    }

    const data=pendingData;
    const task=pendingTask;
    const requestId=pendingRequestId;

setConsent(requestId,task,true);
    await logAuditEvent("CONSENT_GRANTED",{
        task:task,
        requestId:requestId
    });

    consentSection.style.display="none";

    pendingData=null;
    pendingTask=null;
    pendingRequestId=null;

    try {
        await runTask(data,task,requestId);
    }
    catch(error) {
        output.textContent="Error: "+error.message;
    }
});



denyButton.addEventListener("click",async function() {

    if(pendingOfflineRequest) {

        const request=pendingOfflineRequest;

setConsent(request.id,request.task,false);
        await logAuditEvent("CONSENT_DENIED",{
            task:request.task,
            requestId:request.id,
            source:"OFFLINE_QUEUE"
        });

        pendingOfflineRequest=null;
        pendingTask=null;
        pendingRequestId=null;

        consentSection.style.display="none";

        output.textContent="Offline request denied. It remains queued and will not be transmitted.";

        return;
    }

    if(pendingTask && pendingRequestId) {

setConsent(pendingRequestId,pendingTask,false);
        await logAuditEvent("CONSENT_DENIED",{
            task:pendingTask,
            requestId:pendingRequestId
        });
    }

    consentSection.style.display="none";

    output.textContent="Remote processing denied. No remote request was sent.";

    pendingData=null;
    pendingTask=null;
    pendingRequestId=null;
});

window.addEventListener("load",requestOfflineConsent);