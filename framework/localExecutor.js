
function executeLocally(data,task) {

    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Invalid input data");
    }

    if(task==="calculate_average") {

        if(!Array.isArray(data.marks) || data.marks.length===0) {
            throw new Error("Marks must be a non-empty array");
        }

        if(!data.marks.every(
            mark=>
                typeof mark==="number" &&
                Number.isFinite(mark) &&
                mark>=0 &&
                mark<=100
        )) {
            throw new Error("Marks must be valid numbers between 0 and 100");
        }

        const total=data.marks.reduce(
            (sum,mark)=>sum+mark,
            0
        );

        return {
            result:total/data.marks.length,
            execution:"LOCAL"
        };
    }

    if(task==="validate_email") {

        if(
            typeof data.email!=="string" ||
            !data.email.trim()
        ) {
            throw new Error("Email is required");
        }

        const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            data.email.trim()
        );

        return {
            result:valid,
            execution:"LOCAL"
        };
    }

    throw new Error("Unsupported local task");
}

export {executeLocally};
