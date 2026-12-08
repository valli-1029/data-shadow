
import {canTransmitField} from "./privacyPolicy.js";
import {detectPIIInText} from "./text_detector.js";

const blockedTypes=[
    "PAN",
    "AADHAAR",
    "PASSWORD",
    "PASSPORT",
    "VOTER_ID",
    "DRIVING_LICENCE",
    "BANK_ACCOUNT",
    "IFSC",
    "UPI_ID",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "CVV",
    "OTP",
    "PIN",
    "PHONE",
    "EMAIL",
    "PERSON_NAME",
    "PERSONAL_INFORMATION",
    "ADDRESS",
    "DATE_OF_BIRTH",
    "FAMILY_INFORMATION",
    "PARENT_INFORMATION",
    "MEDICAL_INFORMATION",
    "GUARDIAN_PHONE",
    "PARENT_PHONE",
    "EMERGENCY_CONTACT"
];

function inspectValue(value,field) {

    if(typeof value==="string") {

        const detected=detectPIIInText(value);

        const blocked=detected.find(
            item=>blockedTypes.includes(item.type)
        );

        if(blocked) {
            throw new Error(
                "Sensitive information detected in field: "+field
            );
        }

        return;
    }

    if(Array.isArray(value)) {

        for(const item of value) {
            inspectValue(item,field);
        }

        return;
    }

    if(value!==null && typeof value==="object") {
        throw new Error(
            "Nested objects are not supported in remote fields: "+field
        );
    }

    if(
        typeof value==="undefined" ||
        typeof value==="function" ||
        typeof value==="symbol" ||
        typeof value==="bigint" ||
        (typeof value==="number" && !Number.isFinite(value))
    ) {
        throw new Error("Invalid value in remote field: "+field);
    }
}

function minimizeData(data,requiredFields) {

    if(
        !data ||
        typeof data!=="object" ||
        Array.isArray(data)
    ) {
        throw new Error("Input data must be an object");
    }

    if(!Array.isArray(requiredFields)) {
        throw new Error("Required fields must be an array");
    }

    const minimizedData={};

    for(const field of requiredFields) {

        if(typeof field!=="string" || !field.trim()) {
            throw new Error("Invalid required field");
        }

        if(!canTransmitField(field)) {
            throw new Error(
                "Transmission blocked by privacy policy: "+field
            );
        }

        if(!Object.hasOwn(data,field)) {
            throw new Error(
                "Required field is missing: "+field
            );
        }

        const value=data[field];

        inspectValue(value,field);

        minimizedData[field]=value;
    }

    return minimizedData;
}

export {minimizeData};
