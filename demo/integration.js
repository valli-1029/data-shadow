import {
    executeDataShadow,
    getAvailableTasks
} from "../framework/index.js";

console.log("DataShadow framework imported successfully");

console.log("Available tasks:",getAvailableTasks());

console.log("Execution function:",typeof executeDataShadow);