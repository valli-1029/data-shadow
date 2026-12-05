const taskRegistry={
    calculate_average:{
        requiredFields:["marks","studentNotes"],
        allowedExecution:["REMOTE","HYBRID"],
        endpoint:"http://localhost:3000/calculate-average",
        offlineAllowed:true
    },

    validate_email:{
        requiredFields:["email"],
        allowedExecution:["LOCAL"],
        offlineAllowed:false
    },
    calculate_student_report:{
    requiredFields:["name","marks"],
    allowedExecution:["HYBRID"],
    endpoint:"http://localhost:3000/calculate-average",
    offlineAllowed:true
}
};

function getTaskCapability(task) {

    if(!Object.hasOwn(taskRegistry,task)) {
        throw new Error("Unsupported task: "+task);
    }

    return taskRegistry[task];
}

function getAvailableTasks() {
    return Object.keys(taskRegistry);
}

export {taskRegistry,getTaskCapability,getAvailableTasks};