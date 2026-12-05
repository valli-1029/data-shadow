const taskRegistry={
    calculate_average:{
        requiredFields:["marks"],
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

function registerTask(name,config) {
    if(!name || typeof name!=="string") {
        throw new Error("Task name is required");
    }

    if(Object.hasOwn(taskRegistry,name)) {
        throw new Error("Task already registered: "+name);
    }

    if(!config || !Array.isArray(config.requiredFields) ||
       !Array.isArray(config.allowedExecution) ||
       config.allowedExecution.length===0) {
        throw new Error("Invalid task configuration");
    }

    const validExecutions=["LOCAL","REMOTE","HYBRID"];

    if(!config.allowedExecution.every(type=>validExecutions.includes(type))) {
        throw new Error("Invalid execution type");
    }

    taskRegistry[name]=config;
}

function getTaskCapability(task) {
    if(!Object.hasOwn(taskRegistry,task)) {
        throw new Error("Unsupported task: "+task);
    }

    return taskRegistry[task];
}

function getAvailableTasks() {
    return Object.keys(taskRegistry);
}

export {taskRegistry,registerTask,getTaskCapability,getAvailableTasks};