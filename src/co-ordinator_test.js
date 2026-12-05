
import {executeDataShadow} from "../framework/co-ordinator.js";

async function testDataShadow() {

  const userData={
    marks:[80,90,85],
    studentNotes:"Third year student",
    semester:5,
    department:"CSE"
};

const result=await executeDataShadow(
    userData,
    "calculate_average"
);

console.log(JSON.stringify(result,null,2));
}

testDataShadow();