
const fieldRules=[
    [/^(password|passwd|passcode|userpassword)$/, "PASSWORD"],
    [/^(aadhaar|aadhar|uidai|uid)(number|no|id)?$/, "AADHAAR"],
    [/^(pan|pannumber|panno|pancard)$/, "PAN"],
    [/^(passport|passportnumber|passportno)$/, "PASSPORT"],
    [/^(voterid|voteridnumber|epicnumber)$/, "VOTER_ID"],
    [/^(drivinglicense|drivinglicence|licensenumber|dlno|dl)$/, "DRIVING_LICENCE"],
    [/^(bankaccount|bankaccountnumber|accountnumber|accountno|bankacno)$/, "BANK_ACCOUNT"],
    [/^(ifsc|ifsccode)$/, "IFSC"],
    [/^(upi|upiid|virtualpaymentaddress)$/, "UPI_ID"],
    [/^(creditcard|creditcardnumber|debitcard|debitcardnumber|cardnumber)$/, "CREDIT_CARD"],
    [/^(cvv|cvc|cardcvv)$/, "CVV"],
    [/^(otp|verificationcode|securitycode)$/, "OTP"],
    [/^(atmpin|cardpin|transactionpin|securitypin)$/, "PIN"],

    [/^(email|emailid|emailaddress)$/, "EMAIL"],
    [/^(phone|phonenumber|mobilenumber|mobile|telephone|contactnumber)$/, "PHONE"],
    [/^(guardianphone|guardianphonenumber)$/, "GUARDIAN_PHONE"],
    [/^(parentphone|parentphonenumber|fatherphone|motherphone)$/, "PARENT_PHONE"],
    [/^(alternatephone|alternatenumber|secondaryphone)$/, "ALTERNATE_PHONE"],
    [/^(emergencycontact|emergencycontactnumber)$/, "EMERGENCY_CONTACT"],

    [/^(name|fullname|firstname|lastname|middlename)$/, "PERSONAL_INFORMATION"],
    [/^(fathername|mothername|parentname|guardianname|guardianfullname)$/, "PARENT_INFORMATION"],
    [/^(father|mother|parent|guardian)$/, "FAMILY_INFORMATION"],
    [/^(guardianemail|parentemail|fatheremail|motheremail)$/, "PERSONAL_INFORMATION"],
[/^(spousename|husbandname|wifename|siblingname)$/, "FAMILY_INFORMATION"],
[/^(birthplace|placeofbirth)$/, "PERSONAL_INFORMATION"],
[/^(nationality|religion|maritalstatus)$/, "PERSONAL_INFORMATION"],
[/^(collegeid|universityid|admissionnumber|applicationnumber)$/, "STUDENT_ID"],
[/^(branch|department|course|class|section)$/, "EDUCATION_INFORMATION"],
[/^(employer|companyname|workplace)$/, "EMPLOYMENT_INFORMATION"],

    [/^(address|fulladdress|residentialaddress|permanentaddress|currentaddress)$/, "ADDRESS"],
    [/^(dob|dateofbirth|birthdate)$/, "DATE_OF_BIRTH"],
    [/^(gender|sex)$/, "GENDER"],
    [/^(pincode|postalcode|zipcode)$/, "PIN_CODE"],

    [/^(studentid|studentnumber|rollnumber|rollno|registrationnumber|regno)$/, "STUDENT_ID"],
    [/^(employeeid|employeenumber|staffid)$/, "EMPLOYEE_ID"],
    [/^(salary|income|annualincome|monthlyincome)$/, "SALARY"],

    [/^(medical|medicalhistory|healthcondition|diagnosis|medication)$/, "MEDICAL_INFORMATION"]
];

const valuePatterns={
    EMAIL:/^[^\s@]+@[^\s@]+\.[^\s@]+$/i,
    PHONE:/^(?:\+91[\s-]?)?[6-9]\d{9}$/
        ,
    PAN:/^[A-Z]{5}\d{4}[A-Z]$/i
};

function normalizeField(field) {
    return field.toLowerCase().replace(/[_\s-]/g,"");
}

function detectPII(data) {
    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Input must be an object");
    }

    const results=[];

    for(const field of Object.keys(data)) {
        const fieldName=normalizeField(field);
        let type=null;
        let method=null;

        for(const [pattern,detectedType] of fieldRules) {
            if(pattern.test(fieldName)) {
                type=detectedType;
                method="FIELD_NAME";
                break;
            }
        }

        const value=data[field];

        if(type===null && (typeof value==="string" || typeof value==="number")) {
            const text=String(value).trim();

            for(const [detectedType,pattern] of Object.entries(valuePatterns)) {
                if(pattern.test(text)) {
                    type=detectedType;
                    method="PATTERN";
                    break;
                }
            }
        }

        if(type!==null) {
            results.push({
                field,
                type,
                method
            });
        }
    }

    return results;
}

export {detectPII};
