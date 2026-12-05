import {getPrivacyPolicy} from "./privacyPolicy.js";

function decideExecution(classifiedResults,requiredFields) {
    const localFields=[];
    const remoteFields=[];
    const reviewFields=[];

    for(const item of classifiedResults) {
        const policy=getPrivacyPolicy(item.field);

        if(policy==="LOCAL_ONLY" || policy==="NEVER_TRANSMIT") {
            if(!localFields.includes(item.field)) {
                localFields.push(item.field);
            }
        }
        else if(policy==="REQUIRES_REVIEW") {
            if(!reviewFields.includes(item.field)) {
                reviewFields.push(item.field);
            }
        }
    }

    for(const field of requiredFields) {
        const policy=getPrivacyPolicy(field);

        if(policy==="REMOTE_ALLOWED") {
            remoteFields.push(field);
        }
        else if(policy==="LOCAL_ONLY" || policy==="NEVER_TRANSMIT") {
            if(!localFields.includes(field)) {
                localFields.push(field);
            }
        }
        else if(policy==="REQUIRES_REVIEW") {
            if(!reviewFields.includes(field)) {
                reviewFields.push(field);
            }
        }
    }

    let execution="LOCAL";

    if(remoteFields.length>0 && localFields.length===0) {
        execution="REMOTE";
    }
    else if(remoteFields.length>0 && localFields.length>0) {
        execution="HYBRID";
    }

    return {
        execution:execution,
        localFields:localFields,
        remoteFields:remoteFields,
        reviewFields:reviewFields
    };
}

export {decideExecution};