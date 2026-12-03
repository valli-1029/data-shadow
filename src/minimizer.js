function minimizeData(data,requiredFields) {

    const minimizedData={};

    for(const field of requiredFields) {

        if(Object.hasOwn(data,field)) {
            minimizedData[field]=data[field];
        }
    }

    return minimizedData;
}

export {minimizeData};
 