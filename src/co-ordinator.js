
import {analyzeData} from "./index.js";
import {minimizeData} from "./minimizer.js";
import {executeLocally} from "./localExecutor.js";

async function executeDataShadow(data,task) {

    const taskFields={
        calculate_average:["marks"],
        validate_email:["email"]
    };

    if(!Object.hasOwn(taskFields,task)) {
        throw new Error("Unsupported task");
    }

    const analysis=analyzeData(
        data,
        taskFields[task]
    );
    console.log("Task:",task);
console.log("Required fields:",taskFields[task]);
console.log("Decision:",analysis.decision);

    const decision=analysis.decision;

    if(decision.execution==="LOCAL") {

        const result=executeLocally(data,task);

        return {
            classification:analysis.classification,
            decision:decision,
            result:result
        };
    }

    const minimizedData=minimizeData(
        data,
        decision.remoteFields
    );

    const endpoints={
        calculate_average:"http://localhost:3000/calculate-average"
    };

    const response=await fetch(endpoints[task],{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(minimizedData)
    });

    if(!response.ok) {
        throw new Error("Remote execution failed");
    }

    const result=await response.json();

    return {
        classification:analysis.classification,
        decision:decision,
        transmittedData:minimizedData,
        result:result
    };
}

export {executeDataShadow};
