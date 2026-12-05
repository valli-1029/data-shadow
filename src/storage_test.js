
import {saveLocalData,getLocalData} from "../framework/localStorage.js";

async function testStorage() {

    const userData={
        name:"Rahul",
        email:"rahul@gmail.com"
    };

    await saveLocalData("student1",userData);

    const storedData=await getLocalData("student1");

    console.log("Stored local data:",storedData);
}

testStorage();
