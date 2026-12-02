import {detectPII} from "./detector.js";

const data={
    name:"Test User",
    email:"test@example.com",
    phone:"9876543210",
    researchTopic:"Artificial Intelligence",
    marks:85
};

const result=detectPII(data);

console.log(result);