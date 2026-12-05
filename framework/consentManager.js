
const userConsent={};

function setConsent(requestId,approved) {
    userConsent[requestId]=approved;
}

function getConsent(requestId) {
    return userConsent[requestId]===true;
}

function clearConsent(requestId) {
    delete userConsent[requestId];
}

export {
    setConsent,
    getConsent,
    clearConsent
};
