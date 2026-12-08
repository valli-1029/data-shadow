
const userConsent=new Map();

function validateConsentInput(requestId,task) {

    if(typeof requestId!=="string" || !requestId.trim()) {
        throw new Error("Invalid request ID");
    }

    if(typeof task!=="string" || !task.trim()) {
        throw new Error("Invalid task");
    }
}

function getConsentKey(requestId,task) {
    validateConsentInput(requestId,task);

    return JSON.stringify([requestId,task]);
}

function setConsent(requestId,task,approved) {

    const key=getConsentKey(requestId,task);

    if(typeof approved!=="boolean") {
        throw new Error("Consent must be true or false");
    }

    userConsent.set(key,approved);

    return approved;
}

function getConsent(requestId,task) {

    const key=getConsentKey(requestId,task);

    return userConsent.get(key)===true;
}

function clearConsent(requestId,task) {

    const key=getConsentKey(requestId,task);

    return userConsent.delete(key);
}

export {
    setConsent,
    getConsent,
    clearConsent
};
