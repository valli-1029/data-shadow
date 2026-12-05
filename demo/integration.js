
import {
    executeDataShadow,
    getAvailableTasks,
    registerTask,
    registerPrivacyPolicy,
    getPrivacyPolicy
} from "../framework/index.js";

console.log("DataShadow framework imported successfully");

console.log("Available tasks:",getAvailableTasks());

console.log("Execution function:",typeof executeDataShadow);

registerTask("calculate_total",{
    requiredFields:["price","quantity"],
    allowedExecution:["LOCAL"],
    offlineAllowed:false
});

registerPrivacyPolicy("price","LOCAL_ONLY");
registerPrivacyPolicy("quantity","LOCAL_ONLY");

console.log("Custom task registered:",getAvailableTasks());

console.log("Price policy:",getPrivacyPolicy("price"));

console.log("Quantity policy:",getPrivacyPolicy("quantity"));
registerPrivacyPolicy("testField","NEVER_TRANSMIT");

console.log("Test field policy:",getPrivacyPolicy("testField"));