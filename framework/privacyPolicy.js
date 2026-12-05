
const privacyPolicies={
    name:"LOCAL_ONLY",
    email:"LOCAL_ONLY",
    phone:"LOCAL_ONLY",
    address:"LOCAL_ONLY",
    password:"NEVER_TRANSMIT",
    pan:"NEVER_TRANSMIT",
    aadhaar:"NEVER_TRANSMIT",
    marks:"REMOTE_ALLOWED",
    department:"REMOTE_ALLOWED",
    semester:"REMOTE_ALLOWED"
};

function registerPrivacyPolicy(field,policy) {
    if(!field || typeof field!=="string") {
        throw new Error("Field name is required");
    }

    const validPolicies=[
        "LOCAL_ONLY",
        "NEVER_TRANSMIT",
        "REMOTE_ALLOWED"
    ];

    if(!validPolicies.includes(policy)) {
        throw new Error("Invalid privacy policy");
    }

    privacyPolicies[field]=policy;
}

function getPrivacyPolicy(field) {
    if(Object.hasOwn(privacyPolicies,field)) {
        return privacyPolicies[field];
    }

    return "REQUIRES_REVIEW";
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
