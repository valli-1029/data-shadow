
import {reconstructResult} from "../reconstructor.js";

const localData={
    name:"Pravalika",
    email:"test@gmail.com"
};

const remoteResult={
    average:85,
    execution:"REMOTE"
};

console.log(
    "Hybrid result:",
    reconstructResult(
        localData,
        remoteResult,
        ["name","email"]
    )
);

console.log(
    "Missing local fields:",
    reconstructResult(
        {},
        remoteResult,
        ["name"]
    )
);

try {
    reconstructResult(localData,null,["name"]);
}
catch(error) {
    console.log("Invalid remote result:",error.message);
}
