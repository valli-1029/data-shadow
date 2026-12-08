
export {analyzeData} from "./analyzer.js";
export {executeDataShadow} from "./co-ordinator.js";

export {
    detectPII
} from "./detector.js";

export {
    detectPIIInText
} from "./text_detector.js";

export {classifyData} from "./classifier.js";
export {decideExecution} from "./decisionEngine.js";
export {minimizeData} from "./minimizer.js";
export {executeLocally} from "./localExecutor.js";
export {reconstructResult} from "./reconstructor.js";

export {
    getPrivacyPolicy,
    canTransmitField,
    registerPrivacyPolicy
} from "./privacyPolicy.js";

export {
    getTaskCapability,
    getAvailableTasks,
    registerTask,
    validateTaskData
} from "./taskRegistry.js";

export {
    setConsent,
    getConsent,
    clearConsent
} from "./consentManager.js";

export {
    isOnline,
    createOfflineRequest,
    queueRemoteRequest,
    processOfflineQueue,
    startOfflineSync,
    retrieveOfflineResult
} from "./offlineManager.js";

export {
    logAuditEvent,
    getAuditLogs
} from "./auditLogger.js";

export {getOfflineRequests} from "./localStorage.js";
