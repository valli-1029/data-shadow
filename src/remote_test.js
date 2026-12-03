
const response=await fetch("http://localhost:3000/calculate-average",{

    method:"POST",

    headers:{
        "Content-Type":"application/json"
    },

    body:JSON.stringify({
        marks:[80,90,85]
    })
});

const result=await response.json();

console.log(result);
