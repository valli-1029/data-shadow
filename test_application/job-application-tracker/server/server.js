
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";

dotenv.config();

const app=express();

app.use(cors({
    origin:[
        "http://localhost:5174",
        "http://localhost:5175"
    ]
}));

app.use(express.json({limit:"20kb"}));

const validStatuses=[
    "Applied",
    "Assessment",
    "Interview",
    "Selected",
    "Rejected"
];

function validateApplication(data) {
    if(!data.company || !data.role ||
       typeof data.company!=="string" ||
       typeof data.role!=="string" ||
       !data.company.trim() ||
       !data.role.trim()) {
        return "Company and role are required";
    }

    if(!validStatuses.includes(data.status)) {
        return "Invalid application status";
    }

    const dateFields=[
        "applicationDate",
        "interviewDate",
        "followUpDate"
    ];

    for(const field of dateFields) {
        if(data[field] && !/^\d{4}-\d{2}-\d{2}$/.test(data[field])) {
            return "Invalid date: "+field;
        }
    }

    return null;
}

app.get("/api/applications",async(req,res)=>{
    try {
        const [rows]=await db.execute(
            "SELECT * FROM applications ORDER BY createdAt DESC"
        );

        res.json(rows);
    }
    catch(error) {
        console.error(error);
        res.status(500).json({error:"Unable to retrieve applications"});
    }
});
app.post("/api/applications",async(req,res)=>{
    try {
        const error=validateApplication(req.body);

        if(error) {
            return res.status(400).json({error});
        }

        const {
            company,
            role,
            location,
            applicationDate,
            status,
            interviewDate,
            interviewRound,
            followUpDate
        }=req.body;

        const [result]=await db.execute(
            `INSERT INTO applications
            (company,role,location,applicationDate,status,
            interviewDate,interviewRound,followUpDate)
            VALUES(?,?,?,?,?,?,?,?)`,
            [
                company.trim(),
                role.trim(),
                location || "",
                applicationDate || null,
                status,
                interviewDate || null,
                interviewRound || "",
                followUpDate || null
            ]
        );

        res.status(201).json({
            message:"Application created",
            id:result.insertId
        });
    }
    catch(error) {
        console.error(error);
        res.status(500).json({error:"Unable to create application"});
    }
});
app.post("/api/applications/update",async(req,res)=>{
    try {
        const error=validateApplication(req.body);

        if(error) {
            return res.status(400).json({error});
        }

        const {
            id,
            company,
            role,
            location,
            applicationDate,
            status,
            interviewDate,
            interviewRound,
            followUpDate
        }=req.body;

        if(!Number.isInteger(Number(id)) || Number(id)<=0) {
            return res.status(400).json({error:"Invalid application id"});
        }

        const [result]=await db.execute(
            `UPDATE applications SET
            company=?,
            role=?,
            location=?,
            applicationDate=?,
            status=?,
            interviewDate=?,
            interviewRound=?,
            followUpDate=?
            WHERE id=?`,
            [
                company.trim(),
                role.trim(),
                location || "",
                applicationDate || null,
                status,
                interviewDate || null,
                interviewRound || "",
                followUpDate || null,
                Number(id)
            ]
        );

        if(result.affectedRows===0) {
            const [rows]=await db.execute(
                "SELECT id FROM applications WHERE id=?",
                [Number(id)]
            );

            if(rows.length===0) {
                return res.status(404).json({error:"Application not found"});
            }
        }

        res.json({message:"Application updated"});
    }
    catch(error) {
        console.error(error);
        res.status(500).json({error:"Unable to update application"});
    }
});

app.put("/api/applications/:id",async(req,res)=>{
    try {
        const error=validateApplication(req.body);

        if(error) {
            return res.status(400).json({error});
        }

        const {
            company,
            role,
            location,
            applicationDate,
            status,
            interviewDate,
            interviewRound,
            followUpDate
        }=req.body;

        const [result]=await db.execute(
            `UPDATE applications SET
            company=?,
            role=?,
            location=?,
            applicationDate=?,
            status=?,
            interviewDate=?,
            interviewRound=?,
            followUpDate=?
            WHERE id=?`,
            [
                company.trim(),
                role.trim(),
                location || "",
                applicationDate || null,
                status,
                interviewDate || null,
                interviewRound || "",
                followUpDate || null,
                req.params.id
            ]
        );

        if(result.affectedRows===0) {
            return res.status(404).json({error:"Application not found"});
        }

        res.json({message:"Application updated"});
    }
    catch(error) {
        console.error(error);
        res.status(500).json({error:"Unable to update application"});
    }
});
app.post("/api/applications/delete",async(req,res)=>{
    try {
        const {id}=req.body;

        if(!Number.isSafeInteger(id) || id<=0) {
            return res.status(400).json({
                error:"Invalid application ID"
            });
        }

        const [result]=await db.execute(
            "DELETE FROM applications WHERE id=?",
            [id]
        );

        if(result.affectedRows===0) {
            return res.status(404).json({
                error:"Application not found"
            });
        }

        res.json({
            message:"Application deleted",
            id
        });
    }
    catch(error) {
        console.error(error);
        res.status(500).json({
            error:"Unable to delete application"
        });
    }
});

app.delete("/api/applications/:id",async(req,res)=>{
    try {
        const [result]=await db.execute(
            "DELETE FROM applications WHERE id=?",
            [req.params.id]
        );

        if(result.affectedRows===0) {
            return res.status(404).json({error:"Application not found"});
        }

        res.json({message:"Application deleted"});
    }
    catch(error) {
        console.error(error);
        res.status(500).json({error:"Unable to delete application"});
    }
});

const PORT=process.env.PORT || 3000;

app.listen(PORT,()=>{
    console.log("Job Tracker server running on port "+PORT);
});
