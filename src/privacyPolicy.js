
const privacyPolicies={
    name:"LOCAL_ONLY",
    email:"LOCAL_ONLY",
    phone:"LOCAL_ONLY",
    address:"LOCAL_ONLY",
    password:"NEVER_TRANSMIT",
    marks:"REMOTE_ALLOWED",
    department:"REMOTE_ALLOWED",
    semester:"REMOTE_ALLOWED"
};

function getPrivacyPolicy(field) {

    if(Object.hasOwn(privacyPolicies,field)) {
        return privacyPolicies[field];
    }

    return "REQUIRES_REVIEW";
}

export {getPrivacyPolicy,privacyPolicies};
