
function detectPIIInText(text) {

    const results=[];

    if(typeof text!=="string") {
        return results;
    }

    const patterns={
        EMAIL:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,

        PHONE:/(?:\+91[\s-]?)?[6-9]\d{9}\b/g,

        PAN:/\b[A-Z]{5}\d{4}[A-Z]\b/gi,

        AADHAAR:/\b(?:\d{4}[\s-]?){2}\d{4}\b/g,

        PASSPORT:/\b[A-PR-WYa-pr-wy][0-9]{7}\b/g,

        VOTER_ID:/\b[A-Z]{3}[0-9]{7}\b/gi,

        IFSC:/\b[A-Z]{4}0[A-Z0-9]{6}\b/gi,

        UPI_ID:/\bUPI(?:\s*ID)?\s*[:\-]?\s*[a-zA-Z0-9._-]+@[a-zA-Z]{2,}\b/gi,

        PIN_CODE:/\b[1-9][0-9]{5}\b/g,

        BANK_ACCOUNT:/\b(?:account|a\/c|bank account)\s*(?:number|no\.?)?\s*[:\-]?\s*\d{9,18}\b/gi,

        DATE_OF_BIRTH:/\b(?:date of birth|dob|birth date)\s*[:\-]?\s*\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/gi,

        PERSON_NAME:/\b(?:my name is|name|father's name|mother's name|parent's name|guardian's name|father name|mother name|guardian name)\s*[:\-]?\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}\b/gi,

        ADDRESS:/\b(?:address|residential address|home address|permanent address|current address)\s*[:\-]?\s*[^,\n]+/gi
    };

    for(const type in patterns) {

        const matches=text.match(patterns[type]);

        if(matches) {
            for(const value of matches) {
                results.push({
                    type,
                    value
                });
            }
        }
    }

    return results;
}

export {detectPIIInText};
