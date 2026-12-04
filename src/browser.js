
import {executeDataShadow} from "./co-ordinator.js";
import {retrieveOfflineResult} from "./offlineManager.js";
import {logAuditEvent, getAuditLogs} from "./auditLogger.js";
import {setConsent} from "./consentManager.js";

const form=document.getElementById("dataForm");
const output=document.getElementById("output");

const consentSection=document.getElementById("consentSection");
const consentMessage=document.getElementById("consentMessage");
const allowButton=document.getElementById("allowConsent");
const denyButton=document.getElementById("denyConsent");

let pendingData=null;
let pendingTask=null;

window.retrieveOfflineResult=retrieveOfflineResult;
window.getAuditLogs=getAuditLogs;
window.executeDataShadow=executeDataShadow;

async function runTask(data,task) {

    const result=await executeDataShadow(data,task);

    if(result.status==="CONSENT_REQUIRED") {

        pendingData=data;
        pendingTask=task;

        consentMessage.textContent=result.message;
        consentSection.style.display="block";

        output.textContent="Waiting for your consent.";

        return;
    }

    output.textContent=JSON.stringify(result,null,2);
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
        await runTask(userData,"calculate_average");
    }
    catch(error) {
        output.textContent="Error: "+error.message;
    }
});

allowButton.addEventListener("click",async function() {

    if(!pendingData || !pendingTask) {
        return;
    }

    setConsent(pendingTask,true);
    await logAuditEvent("CONSENT_GRANTED",{
    task:pendingTask
});

    consentSection.style.display="none";
    output.textContent="Consent granted. Executing task...";

    try {
        await runTask(pendingData,pendingTask);
    }
    catch(error) {
        output.textContent="Error: "+error.message;
    }

    pendingData=null;
    pendingTask=null;
});

denyButton.addEventListener("click",async function() {

    if(pendingTask) {
        setConsent(pendingTask,false);
    }
    await logAuditEvent("CONSENT_DENIED",{
    task:pendingTask
});

    consentSection.style.display="none";

    output.textContent="Remote processing denied. No remote request was sent.";

    pendingData=null;
    pendingTask=null;
});
