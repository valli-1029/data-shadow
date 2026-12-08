
const sensitiveTypes=[
    "PAN",
    "AADHAAR",
    "PASSPORT",
    "VOTER_ID",
    "DRIVING_LICENCE",
    "BANK_ACCOUNT",
    "IFSC",
    "PASSWORD",
    "OTP",
    "PIN",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "CVV",
    "UPI_ID"
];

const personalTypes=[
    "PERSONAL_INFORMATION",
    "PERSON_NAME",
    "EMAIL",
    "PHONE",
    "ALTERNATE_PHONE",
    "GUARDIAN_PHONE",
    "PARENT_PHONE",
    "EMERGENCY_CONTACT",
    "ADDRESS",
    "DATE_OF_BIRTH",
    "GENDER",
    "PIN_CODE",
    "STUDENT_ID",
    "ROLL_NUMBER",
    "REGISTRATION_NUMBER",
    "EMPLOYEE_ID",
    "MEDICAL_INFORMATION",
    "FAMILY_INFORMATION",
    "PARENT_INFORMATION",
    "GUARDIAN_INFORMATION",
    "EDUCATION_INFORMATION",
    "EMPLOYMENT_INFORMATION",
    "SALARY"
];

function classifyData(results) {

    if(!Array.isArray(results)) {
        throw new Error("Classification input must be an array");
    }

    const classifications=[];

    for(const item of results) {

        let classification="UNCLASSIFIED";

        if(sensitiveTypes.includes(item.type)) {
            classification="SENSITIVE";
        }

        else if(personalTypes.includes(item.type)) {
            classification="PERSONAL";
        }

        classifications.push({
            field:item.field,
            type:item.type,
            classification,
            method:item.method
        });
    }

    return classifications;
}

export {classifyData};
