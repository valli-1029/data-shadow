
import {detectPII} from "./detector.js";
import {detectPIIInText} from "./text_detector.js";
import {classifyData} from "./classifier.js";
import {decideExecution} from "./decisionEngine.js";
import {getPrivacyPolicy} from "./privacyPolicy.js";

function analyzeData(data,requiredFields) {

    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Invalid input data");
    }

    if(!Array.isArray(requiredFields) ||
       !requiredFields.every(field=>typeof field==="string" && field.trim())) {
        throw new Error("Required fields must be an array of valid field names");
    }

    const structuredResults=detectPII(data);
    const textResults=[];

    function scanValue(value,field) {

        if(typeof value==="string") {

            const results=detectPIIInText(value);

            for(const item of results) {
                textResults.push({
                    field,
                    type:item.type,
                    method:"TEXT_PATTERN"
                });
            }

            return;
        }

        if(Array.isArray(value)) {
            for(let i=0;i<value.length;i++) {
                scanValue(value[i],field+"["+i+"]");
            }

            return;
        }

        if(value && typeof value==="object") {
            for(const key of Object.keys(value)) {
                const nestedField=field+"."+key;

                const nestedDetection=detectPII({
                    [key]:value[key]
                });

                for(const item of nestedDetection) {
                    textResults.push({
                        field:nestedField,
                        type:item.type,
                        method:"FIELD_NAME"
                    });
                }

                scanValue(value[key],nestedField);
            }
        }
    }

    for(const field of Object.keys(data)) {
        scanValue(data[field],field);
    }

    const uniqueResults=new Map();

    for(const item of [...structuredResults,...textResults]) {
        const key=JSON.stringify([item.field,item.type]);

        if(!uniqueResults.has(key)) {
            uniqueResults.set(key,item);
        }
    }

    const classifiedResults=classifyData(
        [...uniqueResults.values()]
    );
    function containsNestedObject(value) {

    if(Array.isArray(value)) {
        return value.some(item=>containsNestedObject(item));
    }

    if(value && typeof value==="object") {
        return true;
    }

    return false;
}

   for(const field of Object.keys(data)) {

    const policy=getPrivacyPolicy(field);

    const existing=classifiedResults.find(
        item=>item.field===field
    );

    if(
        containsNestedObject(data[field]) &&
        (!existing ||
         !["PERSONAL","SENSITIVE"].includes(existing.classification))
    ) {
        if(existing) {
            existing.classification="REQUIRES_REVIEW";
            existing.method="NESTED_OBJECT_REVIEW";
        } else {
            classifiedResults.push({
                field,
                type:"NESTED_OBJECT",
                classification:"REQUIRES_REVIEW",
                method:"NESTED_OBJECT_REVIEW"
            });
        }

        continue;
    }

    if(
        policy==="REQUIRES_REVIEW" &&
        !existing
    ) {
        classifiedResults.push({
            field,
            type:"UNKNOWN",
            classification:"REQUIRES_REVIEW",
            method:"PRIVACY_POLICY"
        });
    }
}

    const decision=decideExecution(
        classifiedResults,
        requiredFields
    );

    return {
        classification:classifiedResults,
        decision
    };
}

export {analyzeData};
