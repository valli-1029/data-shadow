
import {canTransmitField} from "./privacyPolicy.js";

function minimizeData(data,requiredFields) {

    const minimizedData={};

    for(const field of requiredFields) {

        if(!canTransmitField(field)) {
            throw new Error("Transmission blocked by privacy policy: "+field);
        }

        if(Object.hasOwn(data,field)) {
            minimizedData[field]=data[field];
        }
    }

    return minimizedData;
}

export {minimizeData};
