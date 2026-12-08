import {
    executeDataShadow,
    registerPrivacyPolicy,
    getPrivacyPolicy,
    getAuditLogs,
    processOfflineQueue,
    isOnline,
    setConsent,
    getTaskCapability
} from "datashadow-framework";

const remoteFields=[
    "company",
    "role",
    "location",
    "applicationDate",
    "status",
    "interviewDate",
    "interviewRound",
    "followUpDate",
    "id"
];

for(const field of remoteFields) {
    registerPrivacyPolicy(field,"REMOTE_ALLOWED");
}

registerPrivacyPolicy("notes","LOCAL_ONLY");
registerPrivacyPolicy("homeAddress","LOCAL_ONLY");
registerPrivacyPolicy("phone","LOCAL_ONLY");
registerPrivacyPolicy("email","LOCAL_ONLY");

console.table({
    company:getPrivacyPolicy("company"),
    role:getPrivacyPolicy("role"),
    location:getPrivacyPolicy("location"),
    applicationDate:getPrivacyPolicy("applicationDate"),
    interviewDate:getPrivacyPolicy("interviewDate"),
    interviewRound:getPrivacyPolicy("interviewRound"),
    followUpDate:getPrivacyPolicy("followUpDate"),
    notes:getPrivacyPolicy("notes")
});

window.executeDataShadow=executeDataShadow;
window.setConsent=setConsent;
window.getAuditLogs=getAuditLogs;
window.processOfflineQueue=processOfflineQueue;
window.getPrivacyPolicy=getPrivacyPolicy;
window.isOnline=isOnline;
window.getTaskCapability=getTaskCapability;