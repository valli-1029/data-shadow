
import {minimizeData} from "./minimizer.js";

const userData={
    name:"Rahul",
    email:"rahul@gmail.com",
    phone:"9876543210",
    marks:85,
    subject:"DBMS"
};

const requiredFields=["marks","subject"];

const result=minimizeData(userData,requiredFields);

console.log("Original Data:");
console.log(userData);

console.log("Minimized Data:");
console.log(result);
