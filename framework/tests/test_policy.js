
import {
    getPrivacyPolicy,
    canTransmitField,
    registerPrivacyPolicy
} from "./privacyPolicy.js";

const fields=[
    "name",
    "guardianPhone",
    "father_name",
    "PAN",
    "aadhaarNumber",
    "bankAccount",
    "password",
    "marks",
    "company",
    "unknownField"
];

for(const field of fields) {
    console.log(field,getPrivacyPolicy(field));
}

console.log("PAN transmission:",canTransmitField("PAN"));
console.log("Marks transmission:",canTransmitField("marks"));

try {
    registerPrivacyPolicy("aadhaar","REMOTE_ALLOWED");
} catch(error) {
    console.log(error.message);
}
