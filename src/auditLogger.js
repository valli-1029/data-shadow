
const auditLogs=[];

function logAuditEvent(event,details={}) {

    const log={
        id:crypto.randomUUID(),
        event:event,
        details:details,
        timestamp:new Date().toISOString()
    };

    auditLogs.push(log);

    console.log("DataShadow Audit:",log);

    return log;
}

function getAuditLogs() {
    return auditLogs;
}

function clearAuditLogs() {
    auditLogs.length=0;
}

export {
    logAuditEvent,
    getAuditLogs,
    clearAuditLogs
};
