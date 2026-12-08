
import {getPrivacyPolicy} from "./privacyPolicy.js";

const sensitiveTypes=[
    "PAN",
    "AADHAAR",
    "PASSWORD",
    "BANK_ACCOUNT",
    "PASSPORT",
    "VOTER_ID",
    "DRIVING_LICENCE",
    "IFSC",
    "UPI_ID",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "CVV",
    "OTP",
    "PIN"
];

function decideExecution(classifiedResults,requiredFields) {

    if(!Array.isArray(classifiedResults) ||
       !Array.isArray(requiredFields)) {
        throw new Error("Invalid decision engine input");
    }

    const localFields=[];
    const remoteFields=[];
    const reviewFields=[];

    function addUnique(list,field) {
        if(!list.includes(field)) {
            list.push(field);
        }
    }

    for(const item of classifiedResults) {

        if(!item || typeof item.field!=="string" || !item.field.trim()) {
            throw new Error("Invalid classification result");
        }

        const field=item.field;
        const policy=getPrivacyPolicy(field);

        if(
            sensitiveTypes.includes(item.type) ||
            item.classification==="SENSITIVE" ||
            item.classification==="PERSONAL" ||
            policy==="NEVER_TRANSMIT" ||
            policy==="LOCAL_ONLY"
        ) {
            addUnique(localFields,field);
        }

        else if(
            item.classification==="UNCLASSIFIED" ||
            item.classification==="REQUIRES_REVIEW" ||
            policy==="REQUIRES_REVIEW" ||
            item.classification!=="PUBLIC"
        ) {
            addUnique(reviewFields,field);
        }

        else if(
    item.classification==="PUBLIC" &&
    policy==="REMOTE_ALLOWED"
) {
    addUnique(remoteFields,field);
}

else {
    addUnique(reviewFields,field);
}
    }

    for(const field of requiredFields) {

        if(typeof field!=="string" || !field.trim()) {
            throw new Error("Invalid required field");
        }

        const policy=getPrivacyPolicy(field);

        if(localFields.includes(field) ||
           reviewFields.includes(field)) {
            continue;
        }

        if(policy==="NEVER_TRANSMIT" || policy==="LOCAL_ONLY") {
            addUnique(localFields,field);
        }

        else if(policy==="REMOTE_ALLOWED") {
            addUnique(remoteFields,field);
        }

        else {
            addUnique(reviewFields,field);
        }
    }

    const safeRemoteFields=remoteFields.filter(
        field=>
            !localFields.includes(field) &&
            !reviewFields.includes(field)
    );

   let execution="BLOCKED";

if(reviewFields.length>0) {
    execution="BLOCKED";
}
else if(localFields.length>0 && remoteFields.length>0) {
    execution="HYBRID";
}
else if(localFields.length>0) {
    execution="LOCAL";
}
else if(remoteFields.length>0) {
    execution="REMOTE";
}
    return {
        execution,
        localFields,
        remoteFields:safeRemoteFields,
        reviewFields
    };
}

export {decideExecution};
