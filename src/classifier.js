function classifyData(results) {

    const classifications=[];

    const sensitiveTypes=[
        "PAN",
        "AADHAAR",
        "PASSWORD",
        "BANK_ACCOUNT"
    ];

    const personalTypes=[
        "PERSONAL_INFORMATION",
        "EMAIL",
        "PHONE"
    ];

    for(const item of results) {

        let classification="PUBLIC";

        if(sensitiveTypes.includes(item.type)) {
            classification="SENSITIVE";
        }

        else if(personalTypes.includes(item.type)) {
            classification="PERSONAL";
        }

        classifications.push({
            field:item.field,
            type:item.type,
            classification:classification,
            method:item.method
        });
    }

    return classifications;
}
export {classifyData};