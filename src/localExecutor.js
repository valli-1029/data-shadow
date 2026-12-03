function executeLocally(data,task) {

    if(task==="calculate_average") {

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

        const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);

        return {
            result:valid,
            execution:"LOCAL"
        };
    }

    return {
        error:"Unsupported local task"
    };
}

export {executeLocally};
