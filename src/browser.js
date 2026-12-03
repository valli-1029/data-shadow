
import {executeDataShadow} from "./co-ordinator.js";

const form=document.getElementById("dataForm");
const output=document.getElementById("output");

console.log("DataShadow browser.js loaded");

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
