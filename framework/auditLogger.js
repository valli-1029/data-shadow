
import {saveAuditLog,getAuditLogsFromDB} from "./localStorage.js";

const allowedDetails=[
    "task",
    "requestId",
    "execution",
    "fields",
    "localFields",
    "remoteFields",
    "reviewFields",
    "requiredFields",
    "transmittedFields",
    "status",
    "consent",
    "policy",
    "count",
    "offline"
];

const fieldListDetails=[
    "fields",
    "localFields",
    "remoteFields",
    "reviewFields",
    "requiredFields",
    "transmittedFields"
];

function sanitizeDetails(details={}) {

    if(!details || typeof details!=="object" || Array.isArray(details)) {
        return {};
    }

    const safeDetails={};

    for(const key of allowedDetails) {

        if(!Object.hasOwn(details,key)) {
            continue;
        }

        const value=details[key];

        if(fieldListDetails.includes(key)) {

            if(Array.isArray(value)) {
                safeDetails[key]=value
                    .filter(item=>typeof item==="string")
                    .slice(0,100)
                    .map(item=>item.slice(0,100));
            }

            continue;
        }

        if(typeof value==="string") {
            safeDetails[key]=value.slice(0,100);
        }

        else if(typeof value==="boolean") {
            safeDetails[key]=value;
        }

        else if(typeof value==="number" && Number.isFinite(value)) {
            safeDetails[key]=value;
        }
    }

    return safeDetails;
}

async function logAuditEvent(event,details={}) {

    if(typeof event!=="string" || !event.trim()) {
        throw new Error("Invalid audit event");
    }

    const log={
        id:crypto.randomUUID(),
        event:event.trim().slice(0,100),
        details:sanitizeDetails(details),
        timestamp:new Date().toISOString()
    };

    await saveAuditLog(log);

    console.log("DataShadow Audit:",log);

    return log;
}

async function getAuditLogs() {

    const logs=await getAuditLogsFromDB();

    if(!Array.isArray(logs)) {
        return [];
    }

    return logs
        .filter(log=>
            log &&
            typeof log==="object" &&
            typeof log.event==="string" &&
            typeof log.id==="string"
        )
        .map(log=>({
            id:log.id,
            event:log.event.slice(0,100),
            details:sanitizeDetails(log.details),
            timestamp:
                typeof log.timestamp==="string"
                ? log.timestamp.slice(0,50)
                : ""
        }));
}

export {
    logAuditEvent,
    getAuditLogs
};
