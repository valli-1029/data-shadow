
import {executeDataShadow} from "./co-ordinator.js";
import {saveCompletedRequest,getCompletedRequest} from "./localStorage.js";
import {retrieveOfflineResult} from "./offlineManager.js";
import {getAuditLogs} from "./auditLogger.js";
const form=document.getElementById("dataForm");
const output=document.getElementById("output");

console.log("DataShadow browser.js loaded");
window.retrieveOfflineResult=retrieveOfflineResult;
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

        const result=await executeDataShadow(
            userData,
            "calculate_average"
        );

        output.textContent=JSON.stringify(result,null,2);
    }
    catch(error) {
        output.textContent="Error: "+error.message;
    }
});
async function testCompletedRequest() {
    await saveCompletedRequest("test123",{
        average:85,
        execution:"REMOTE"
    });

    const result=await getCompletedRequest("test123");

    console.log("Saved and retrieved:",result);
}

testCompletedRequest();
window.getAuditLogs=getAuditLogs;