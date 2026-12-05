
function executeLocally(data,task) {

    if(task==="calculate_average") {

        if(!Array.isArray(data.marks) || data.marks.length===0) {
            throw new Error("Marks must be a non-empty array");
        }

        if(!data.marks.every(mark=>typeof mark==="number" && Number.isFinite(mark))) {
            throw new Error("All marks must be valid numbers");
        }

        const total=data.marks.reduce((sum,mark)=>sum+mark,0);

        return {
            result:total/data.marks.length,
            execution:"LOCAL"
        };
    }

    if(task==="validate_email") {

        if(typeof data.email!=="string" || data.email.length===0) {
            throw new Error("Email is required");
        }

        const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);

        return {
            result:valid,
            execution:"LOCAL"
        };
    }

    throw new Error("Unsupported local task");
}

export {executeLocally};
