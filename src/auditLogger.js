
import {saveAuditLog,getAuditLogsFromDB} from "./localStorage.js";

async function logAuditEvent(event,details={}) {

    const log={
        id:crypto.randomUUID(),
        event:event,
        details:details,
        timestamp:new Date().toISOString()
    };

    await saveAuditLog(log);

    console.log("DataShadow Audit:",log);

    return log;
}

async function getAuditLogs() {
    return await getAuditLogsFromDB();
}

export {
    logAuditEvent,
    getAuditLogs
};
