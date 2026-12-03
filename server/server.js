import cors from "cors";
import express from "express";

const app=express();
app.use(cors());
app.use(express.json());

app.post("/calculate-average",(req,res)=>{

    const {marks}=req.body;

    if(!Array.isArray(marks) || marks.length===0 ||
       !marks.every(mark=>typeof mark==="number" && Number.isFinite(mark))) {
        return res.status(400).json({
            error:"Invalid marks"
        });
    }

    const total=marks.reduce((sum,mark)=>sum+mark,0);

    res.json({
        average:total/marks.length,
        execution:"REMOTE"
    });
});

app.listen(3000,()=>{
    console.log("DataShadow server running on port 3000");
});
