
function decideExecution(classifiedResults,requiredFields) {

    const localFields=classifiedResults
        .filter(item=>
            item.classification==="PERSONAL" ||
            item.classification==="SENSITIVE"
        )
        .map(item=>item.field);

    const remoteFields=requiredFields.filter(
        field=>!localFields.includes(field)
    );

    let execution="LOCAL";

    if(localFields.length===0 && remoteFields.length>0) {
        execution="REMOTE";
    }
    else if(localFields.length>0 && remoteFields.length>0) {
        execution="HYBRID";
    }

    return {
        execution:execution,
        localFields:localFields,
        remoteFields:remoteFields
    };
}

export {decideExecution};
