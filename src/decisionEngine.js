
import {getPrivacyPolicy} from "./privacyPolicy.js";

function decideExecution(classifiedResults,requiredFields) {

    const localFields=[];
    const remoteFields=[];

    for(const item of classifiedResults) {

        const policy=getPrivacyPolicy(item.field);

        if(policy==="LOCAL_ONLY" || policy==="NEVER_TRANSMIT") {
            if(!localFields.includes(item.field)) {
                localFields.push(item.field);
            }
        }
    }

    for(const field of requiredFields) {

        const policy=getPrivacyPolicy(field);

        if(policy==="REMOTE_ALLOWED") {
            remoteFields.push(field);
        }
        else if(policy==="LOCAL_ONLY") {
            if(!localFields.includes(field)) {
                localFields.push(field);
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
        remoteFields:remoteFields
    };
}

export {decideExecution};
