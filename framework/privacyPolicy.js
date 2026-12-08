
const privacyPolicies={
    name:"LOCAL_ONLY",
    fullname:"LOCAL_ONLY",
    firstname:"LOCAL_ONLY",
    lastname:"LOCAL_ONLY",
    email:"LOCAL_ONLY",
    phone:"LOCAL_ONLY",
    mobilenumber:"LOCAL_ONLY",
    alternatenumber:"LOCAL_ONLY",
    guardianphone:"LOCAL_ONLY",
    parentphone:"LOCAL_ONLY",
    emergencycontact:"LOCAL_ONLY",
    address:"LOCAL_ONLY",
    homeaddress:"LOCAL_ONLY",
    permanentaddress:"LOCAL_ONLY",
    currentaddress:"LOCAL_ONLY",
    fathername:"LOCAL_ONLY",
    mothername:"LOCAL_ONLY",
    parentname:"LOCAL_ONLY",
    guardianname:"LOCAL_ONLY",
    dob:"LOCAL_ONLY",
    dateofbirth:"LOCAL_ONLY",
    gender:"LOCAL_ONLY",
    pincode:"LOCAL_ONLY",
    studentid:"LOCAL_ONLY",
    rollnumber:"LOCAL_ONLY",
    registrationnumber:"LOCAL_ONLY",
    employeeid:"LOCAL_ONLY",
    salary:"LOCAL_ONLY",
    medicalhistory:"LOCAL_ONLY",
    medicalnotes:"LOCAL_ONLY",
    note:"LOCAL_ONLY",
    notes:"LOCAL_ONLY",studentnotes:"LOCAL_ONLY",

    password:"NEVER_TRANSMIT",
    pan:"NEVER_TRANSMIT",
    aadhaar:"NEVER_TRANSMIT",
    passport:"NEVER_TRANSMIT",
    voterid:"NEVER_TRANSMIT",
    drivinglicence:"NEVER_TRANSMIT",
    bankaccount:"NEVER_TRANSMIT",
    accountnumber:"NEVER_TRANSMIT",
    ifsc:"NEVER_TRANSMIT",
    upi:"NEVER_TRANSMIT",
    upiid:"NEVER_TRANSMIT",
    creditcard:"NEVER_TRANSMIT",
    debitcard:"NEVER_TRANSMIT",
    cvv:"NEVER_TRANSMIT",
    otp:"NEVER_TRANSMIT",
    pin:"NEVER_TRANSMIT",
    securityanswer:"NEVER_TRANSMIT",
    schedule:"NEVER_TRANSMIT",

    marks:"REMOTE_ALLOWED",
    department:"REMOTE_ALLOWED",
    semester:"REMOTE_ALLOWED",
    steps:"REMOTE_ALLOWED",
    duration:"REMOTE_ALLOWED",
    company:"REMOTE_ALLOWED",
    role:"REMOTE_ALLOWED",
    location:"LOCAL_ONLY",
    applicationdate:"REMOTE_ALLOWED",
    status:"REMOTE_ALLOWED",
    interviewdate:"REMOTE_ALLOWED",
    interviewround:"REMOTE_ALLOWED",
    followupdate:"REMOTE_ALLOWED",
    id:"REMOTE_ALLOWED"
};

function normalizeField(field) {
    return field.toLowerCase().replace(/[_\s-]/g,"");
}

function getProtectedPolicy(field) {

    const key=normalizeField(field);

    const protectedPatterns=[
        /password/,
        /aadhaar/,
        /aadhar/,
        /pan(?:number)?$/,
        /passport/,
        /voterid/,
        /drivinglicen[cs]e/,
        /bankaccount/,
        /accountnumber/,
        /ifsc/,
        /upi/,
        /creditcard/,
        /debitcard/,
        /cvv/,
        /otp/,
        /securityanswer/
    ];

    if(protectedPatterns.some(pattern=>pattern.test(key))) {
        return "NEVER_TRANSMIT";
    }

    return null;
}

function registerPrivacyPolicy(field,policy) {

    if(!field || typeof field!=="string") {
        throw new Error("Field name is required");
    }

    const key=normalizeField(field);

    const validPolicies=[
        "LOCAL_ONLY",
        "NEVER_TRANSMIT",
        "REMOTE_ALLOWED"
    ];

    if(!validPolicies.includes(policy)) {
        throw new Error("Invalid privacy policy");
    }

    const protectedPolicy=getProtectedPolicy(key);

    if(protectedPolicy && policy!=="NEVER_TRANSMIT") {
        throw new Error("Sensitive fields cannot be allowed for remote transmission");
    }

    privacyPolicies[key]=policy;
}
function getPrivacyPolicy(field) {
    const normalized=normalizeField(field);

    const protectedPolicy=getProtectedPolicy(normalized);

    if(protectedPolicy) return protectedPolicy;

    return privacyPolicies[normalized] || "REQUIRES_REVIEW";
}

function canTransmitField(field) {
    return getPrivacyPolicy(field)==="REMOTE_ALLOWED";
}

export {
    getPrivacyPolicy,
    canTransmitField,
    privacyPolicies,
    registerPrivacyPolicy
};
