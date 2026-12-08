function reconstructResult(localData={},remoteResult,localFields=[]) {

    if(
        !localData ||
        typeof localData!=="object" ||
        Array.isArray(localData)
    ) {
        throw new Error("Local data must be an object");
    }

    if(!Array.isArray(localFields)) {
        throw new Error("Local fields must be an array");
    }

    if(
        remoteResult===null ||
        typeof remoteResult!=="object" ||
        Array.isArray(remoteResult)
    ) {
        throw new Error("Remote result must be an object");
    }

    const localContext={};

    for(const field of localFields) {

        if(typeof field!=="string" || !field.trim()) {
            throw new Error("Invalid local field");
        }

        if(Object.hasOwn(localData,field)) {
            localContext[field]=localData[field];
        }
    }

    return {
        localContext,
        remoteResult
    };
}

export {reconstructResult};