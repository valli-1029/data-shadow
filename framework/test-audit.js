import {logAuditEvent,getAuditLogs} from "./auditLogger.js";

await logAuditEvent("TEST_EVENT",{
    task:"calculate_average",
    requestId:"test123",
    execution:"REMOTE",
    fields:["marks"],
    email:"test@gmail.com",
    password:"secret123"
});

console.log(await getAuditLogs());