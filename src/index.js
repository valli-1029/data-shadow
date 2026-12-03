import {detectPII} from "./detector.js";
import {detectPIIInText} from "./text_detector.js";

function analyzeData(data) {

    const structuredResults=detectPII(data);

    const textResults=[];

    for(const field in data) {

        if(typeof data[field]==="string") {

            const result=detectPIIInText(data[field]);

            for(const item of result) {
                textResults.push({
                    field:field,
                    type:item.type,
                    method:"TEXT_PATTERN"
                });
            }
        }
    }

    return {
        structured:structuredResults,
        unstructured:textResults
    };
}

export {analyzeData};
