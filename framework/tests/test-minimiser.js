
import {minimizeData} from "../minimizer.js";

function test(name,callback) {
    try {
        console.log(name,minimizeData(...callback));
    }
    catch(error) {
        console.log(name,"BLOCKED:",error.message);
    }
}

test("Normal remote data",[
    {marks:[85,90,78]},
    ["marks"]
]);

test("PAN inside approved field",[
    {company:"PAN: ABCDE1234F"},
    ["company"]
]);

test("Email inside approved field",[
    {company:"Contact: test@gmail.com"},
    ["company"]
]);

test("Private field",[
    {name:"Pravalika"},
    ["name"]
]);

test("Missing required field",[
    {},
    ["marks"]
]);

test("Unexpected nested object",[
    {marks:{value:85}},
    ["marks"]
]);

test("Local field excluded from remote data",[
    {name:"Pravalika",marks:85},
    ["marks"]
]);
