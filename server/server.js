
import cors from "cors";
import express from "express";
import {db} from "./db.js";

const app=express();

app.use(cors());
app.use(express.json({limit:"10kb"}));

app.post("/calculate-average",async (req,res)=>{

    try {

        const requestId=req.headers["x-request-id"];

        if(!requestId) {
            return res.status(400).json({error:"Request ID required"});
        }
        const allowedFields=["marks"];

const receivedFields=Object.keys(req.body);

const unexpectedFields=receivedFields.filter(
    field=>!allowedFields.includes(field)
);

if(unexpectedFields.length>0) {
    return res.status(400).json({
        error:"Unexpected fields received",
        fields:unexpectedFields
    });
}

        const {marks}=req.body;

        if(!Array.isArray(marks) || marks.length===0 ||marks.length>100||
   !marks.every(mark=>typeof mark==="number" && Number.isFinite(mark) && mark>=0 && mark<=100)) {
    return res.status(400).json({error:"Invalid marks"});
}

        const requestData=JSON.stringify(req.body);

        const [existing]=await db.execute(
            "SELECT request_data,result FROM processed_requests WHERE request_id=?",
            [requestId]
        );

        if(existing.length>0) {

            if(JSON.stringify(existing[0].request_data)!==requestData) {
                return res.status(409).json({
                    error:"Request ID reused with different data"
                });
            }

            return res.json(existing[0].result);
        }

        const total=marks.reduce((sum,mark)=>sum+mark,0);

        const result={
            average:total/marks.length,
            execution:"REMOTE"
        };

        await db.execute(
            "INSERT INTO processed_requests (request_id,request_data,result) VALUES (?,?,?)",
            [requestId,requestData,JSON.stringify(result)]
        );

        res.json(result);

    }
    catch(error) {
        console.error("Server error:",error);
        res.status(500).json({error:"Internal server error"});
    }

});

app.listen(3000,()=>{
    console.log("DataShadow server running on port 3000");
});
