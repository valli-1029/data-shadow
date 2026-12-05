
export {executeDataShadow} from "./co-ordinator.js";
export {detectPII} from "./detector.js";
export {detectPIIInText} from "./text_detector.js";
export {classifyData} from "./classifier.js";
export {decideExecution} from "./decisionEngine.js";
export {minimizeData} from "./minimizer.js";
export {executeLocally} from "./localExecutor.js";
export {getPrivacyPolicy,canTransmitField} from "./privacyPolicy.js";
export {getTaskCapability,getAvailableTasks} from "./taskRegistry.js";

function analyzeData(data,requiredFields) {

    const structuredResults=detectPII(data);

    const textResults=[];

    for(const field in data) {

        if(typeof data[field]==="string" && !structuredResults.some(item=>item.field===field)) {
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

    const allResults=[
        ...structuredResults,
        ...textResults
    ];

    const classifiedResults=classifyData(allResults);

   

const decision=decideExecution(
    classifiedResults,
    requiredFields
);

    return {
        classification:classifiedResults,
        decision:decision
    };
}

export {analyzeData};
