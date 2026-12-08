
import {classifyData} from "../classifier.js";

const testData=[
    {field:"pan",type:"PAN",method:"FIELD_NAME"},
    {field:"aadhaarNumber",type:"AADHAAR",method:"FIELD_NAME"},
    {field:"guardianPhone",type:"GUARDIAN_PHONE",method:"FIELD_NAME"},
    {field:"fatherName",type:"PARENT_INFORMATION",method:"FIELD_NAME"},
    {field:"license",type:"DRIVING_LICENCE",method:"FIELD_NAME"},
    {field:"department",type:"EDUCATION_INFORMATION",method:"FIELD_NAME"},
    {field:"unknown",type:"UNKNOWN_TYPE",method:"FIELD_NAME"}
];

console.log(classifyData(testData));
