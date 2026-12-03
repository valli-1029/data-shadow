import {analyzeData} from "./index.js";

const userData={
    name:"Rahul",
    email:"rahul@gmail.com",
    phone:"9876543210",
    message:"Contact me at rahul@gmail.com",
    researchTopic:"Artificial Intelligence"
};

const result=analyzeData(userData);

console.log(JSON.stringify(result,null,2));