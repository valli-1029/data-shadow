import {
    executeDataShadow,
    registerPrivacyPolicy,
    getPrivacyPolicy,
    getAuditLogs,
    processOfflineQueue,
    setConsent,
    getOfflineRequests,
    isOnline
} from "datashadow-framework";
import {
    getTaskCapability
} from "datashadow-framework";

registerPrivacyPolicy("note","LOCAL_ONLY");
registerPrivacyPolicy("schedule","NEVER_TRANSMIT");
registerPrivacyPolicy("name","LOCAL_ONLY");
registerPrivacyPolicy("duration","REMOTE_ALLOWED");
registerPrivacyPolicy("steps","REMOTE_ALLOWED");

console.table({
    note:getPrivacyPolicy("note"),
    schedule:getPrivacyPolicy("schedule"),
    name:getPrivacyPolicy("name"),
    duration:getPrivacyPolicy("duration"),
    steps:getPrivacyPolicy("steps")
});

window.getAuditLogs=getAuditLogs;
window.processOfflineQueue=processOfflineQueue;
window.executeDataShadow=executeDataShadow;
window.setConsent=setConsent;
window.getPrivacyPolicy=getPrivacyPolicy;
window.getOfflineRequests=getOfflineRequests;
window.getTaskCapability=getTaskCapability;
window.isOnline=isOnline;
