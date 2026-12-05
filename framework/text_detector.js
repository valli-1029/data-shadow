
function detectPIIInText(text) {

    const results=[];

    const patterns={
        EMAIL:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        PHONE:/(?:\+91[\s-]?)?[6-9]\d{9}/g
    };

    for(const type in patterns) {

        const matches=text.match(patterns[type]);

        if(matches) {
            for(const value of matches) {
                results.push({
                    type:type,
                    value:value
                });
            }
        }
    }

    return results;
}

export {detectPIIInText};
