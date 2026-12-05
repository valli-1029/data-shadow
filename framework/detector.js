
function detectPII(data) {

    const results=[];
    const patterns={
        email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone:/^(?:\+91[\s-]?)?[6-9]\d{9}$/,
        pan:/^[A-Z]{5}\d{4}[A-Z]$/
    };

    const sensitiveFields=[
        "name",
        "fullname",
        "firstname",
        "lastname",
        "email",
        "phone",
        "address",
        "dob",
        "dateofbirth",
        "pan"
    ];

    for(const field in data) {

        const value=String(data[field]).trim();
        const fieldName=field.toLowerCase().replace(/[_\s-]/g,"");

        let type=null;
        let method=null;

        if(sensitiveFields.includes(fieldName)) {
            type="PERSONAL_INFORMATION";
            method="FIELD_NAME";
        }

        else if(patterns.email.test(value)) {
            type="EMAIL";
            method="PATTERN";
        }

        else if(patterns.phone.test(value)) {
            type="PHONE";
            method="PATTERN";
        }

        else if(patterns.pan.test(value)) {
            type="PAN";
            method="PATTERN";
        }

        if(type!==null) {
            results.push({
                field:field,
                type:type,
                method:method
            });
        }
    }
    return results;
}
export {detectPII};