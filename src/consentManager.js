
const userConsent={};

function setConsent(task,approved) {
    userConsent[task]=approved;
}

function getConsent(task) {
    return userConsent[task]===true;
}

function clearConsent(task) {
    delete userConsent[task];
}

export {
    setConsent,
    getConsent,
    clearConsent
};
