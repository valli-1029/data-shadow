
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
    },

    calculate_fitness_summary:{
        requiredFields:["steps","duration"],
        allowedExecution:["REMOTE","HYBRID"],
        endpoint:"http://localhost:3000/fitness-summary",
        offlineAllowed:true
    },

   create_job_application:{
    requiredFields:[
        "company","role","location","applicationDate",
        "status","interviewDate","interviewRound","followUpDate"
    ],
    allowedExecution:["REMOTE"],
endpoint:"https://data-shadow-ow3q.onrender.com/api/applications",
    offlineAllowed:false
},

   update_job_application:{
    requiredFields:[
        "id","company","role","location","applicationDate",
        "status","interviewDate","interviewRound","followUpDate"
    ],
    allowedExecution:["REMOTE"],
endpoint:"https://data-shadow-ow3q.onrender.com/api/applications/update",
    offlineAllowed:false
},
  delete_job_application:{
    requiredFields:["id"],
    allowedExecution:["REMOTE"],
endpoint:"https://data-shadow-ow3q.onrender.com/api/applications/delete",
    offlineAllowed:false
}
};

const taskValidators={

   calculate_average(data) {

    if(
        !Array.isArray(data.marks) ||
        data.marks.length===0 ||
        data.marks.length>100
    ) {
        throw new Error("Marks must contain between 1 and 100 values");
    }

    if(!data.marks.every(
        mark=>
            typeof mark==="number" &&
            Number.isFinite(mark) &&
            mark>=0 &&
            mark<=100
    )) {
        throw new Error("Marks must be between 0 and 100");
    }
},

    calculate_student_report(data) {

        if(typeof data.name!=="string" || !data.name.trim()) {
            throw new Error("Student name is required");
        }

        taskValidators.calculate_average(data);
    },

    validate_email(data) {

        if(typeof data.email!=="string" || !data.email.trim()) {
            throw new Error("Email is required");
        }

        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            throw new Error("Invalid email");
        }
    },
  calculate_fitness_summary(data) {

    if(
        !Number.isSafeInteger(data.steps) ||
        data.steps<0 ||
        data.steps>100000
    ) {
        throw new Error("Steps must be between 0 and 100000");
    }

    if(
        !Number.isInteger(data.duration) ||
        data.duration<1 ||
        data.duration>1440
    ) {
        throw new Error("Duration must be between 1 and 1440 minutes");
    }
},
delete_job_application(data) {
    if(!Number.isSafeInteger(data.id) || data.id<=0) {
        throw new Error("Invalid application ID");
    }
}
};

function validateTaskConfig(config) {

    if(!config ||
       !Array.isArray(config.requiredFields) ||
       !Array.isArray(config.allowedExecution) ||
       config.allowedExecution.length===0 ||
       typeof config.offlineAllowed!=="boolean") {
        throw new Error("Invalid task configuration");
    }

    if(!config.requiredFields.every(
        field=>typeof field==="string" && field.trim()
    )) {
        throw new Error("Invalid required fields");
    }

    if(new Set(config.requiredFields).size!==config.requiredFields.length) {
        throw new Error("Duplicate required fields");
    }

    const validExecutions=["LOCAL","REMOTE","HYBRID"];

    if(!config.allowedExecution.every(
        type=>validExecutions.includes(type)
    )) {
        throw new Error("Invalid execution type");
    }
       if(config.allowedExecution.some(
        type=>type==="REMOTE" || type==="HYBRID"
    ) && (!config.endpoint || typeof config.endpoint!=="string")) {
        throw new Error("Remote tasks require an endpoint");
    }
}
function validateTaskData(task,data) {
    if(!Object.hasOwn(taskRegistry,task)) {
        throw new Error("Unsupported task: "+task);
    }
    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Invalid task data");
    }
    const capability=taskRegistry[task];

    for(const field of capability.requiredFields) {
        if(!Object.hasOwn(data,field)) {
            throw new Error("Required field is missing: "+field);
        }
    }

    if(Object.hasOwn(taskValidators,task)) {
        taskValidators[task](data);
    }

    return true;
}

function registerTask(name,config) {

    if(typeof name!=="string" || !name.trim()) {
        throw new Error("Task name is required");
    }

    if(Object.hasOwn(taskRegistry,name)) {
        throw new Error("Task already registered: "+name);
    }

    validateTaskConfig(config);

    taskRegistry[name]={
        ...config,
        requiredFields:[...config.requiredFields],
        allowedExecution:[...config.allowedExecution]
    };
}

function getTaskCapability(task) {

    if(!Object.hasOwn(taskRegistry,task)) {
        throw new Error("Unsupported task: "+task);
    }

    const config=taskRegistry[task];

    return {
        ...config,
        requiredFields:[...config.requiredFields],
        allowedExecution:[...config.allowedExecution]
    };
}

function getAvailableTasks() {
    return Object.keys(taskRegistry);
}

export {
    taskRegistry,
    registerTask,
    getTaskCapability,
    getAvailableTasks,
    validateTaskData
};
