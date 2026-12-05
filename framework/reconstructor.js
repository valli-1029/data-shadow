function reconstructResult(localData={},remoteResult,localFields=[]) {

    const localContext={};

    for(const field of localFields) {
        if(Object.hasOwn(localData,field)) {
            localContext[field]=localData[field];
        }
    }

    return {
        localContext:localContext,
        remoteResult:remoteResult
    };
}

export {reconstructResult};