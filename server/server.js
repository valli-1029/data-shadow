
import cors from "cors";
import express from "express";
import {db} from "./db.js";
import {jobTrackerDb} from "./jobTrackerDb.js";

const app=express();

const allowedOrigins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5500"
];

if(process.env.FRONTEND_URL) {
    allowedOrigins.push(
        process.env.FRONTEND_URL.replace(/\/$/,"")
    );
}

app.use(cors({
    origin:allowedOrigins,
    methods:["GET","POST","PUT","DELETE","OPTIONS"],
    allowedHeaders:["Content-Type","x-request-id"]
}));

app.use(express.json({limit:"20kb"}));

function canonicalJSON(value) {
    if(Array.isArray(value)) {
        return "["+value.map(canonicalJSON).join(",")+"]";
    }

    if(value && typeof value==="object") {
        const keys=Object.keys(value).sort();

        return "{"+keys.map(
            key=>JSON.stringify(key)+":"+canonicalJSON(value[key])
        ).join(",")+"}";
    }

    return JSON.stringify(value);
}

function parseStoredJSON(value) {
    if(typeof value==="string") {
        try {
            return JSON.parse(value);
        }
        catch {
            return value;
        }
    }

    return value;
}

async function findExistingRequest(requestId) {
    const [rows]=await db.execute(
        "SELECT request_data,result FROM processed_requests WHERE request_id=?",
        [requestId]
    );

    return rows.length>0 ? rows[0] : null;
}

async function processIdempotentRequest(requestId,requestData,result) {
    const existing=await findExistingRequest(requestId);

    if(existing) {
        const storedData=parseStoredJSON(existing.request_data);

        if(canonicalJSON(storedData)!==canonicalJSON(requestData)) {
            const error=new Error("Request ID reused with different data");
            error.status=409;
            throw error;
        }

        return parseStoredJSON(existing.result);
    }

    try {
        await db.execute(
            "INSERT INTO processed_requests (request_id,request_data,result) VALUES (?,?,?)",
            [
                requestId,
                JSON.stringify(requestData),
                JSON.stringify(result)
            ]
        );

        return result;
    }
    catch(error) {
        if(error.code!=="ER_DUP_ENTRY") {
            throw error;
        }

        const duplicate=await findExistingRequest(requestId);

        if(!duplicate) {
            throw error;
        }

        const storedData=parseStoredJSON(duplicate.request_data);

        if(canonicalJSON(storedData)!==canonicalJSON(requestData)) {
            const conflict=new Error("Request ID reused with different data");
            conflict.status=409;
            throw conflict;
        }

        return parseStoredJSON(duplicate.result);
    }
}

function validateRequest(req,res) {
    const requestId=req.headers["x-request-id"];

    if(
        typeof requestId!=="string" ||
        !requestId.trim() ||
        requestId.length>100
    ) {
        res.status(400).json({error:"Invalid request ID"});
        return null;
    }

    if(
        !req.body ||
        typeof req.body!=="object" ||
        Array.isArray(req.body)
    ) {
        res.status(400).json({error:"Invalid request body"});
        return null;
    }

    return requestId;
}

const validStatuses=[
    "Applied",
    "Assessment",
    "Interview",
    "Selected",
    "Rejected"
];

function validateApplication(data) {
    if(
        !data.company ||
        !data.role ||
        typeof data.company!=="string" ||
        typeof data.role!=="string" ||
        !data.company.trim() ||
        !data.role.trim()
    ) {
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
        if(
            data[field]!==null &&
            data[field]!==undefined &&
            (
                typeof data[field]!=="string" ||
                (data[field]!=="" && !/^\d{4}-\d{2}-\d{2}$/.test(data[field]))
            )
        ) {
            return "Invalid date: "+field;
        }
    }

    return null;
}

app.post("/calculate-average",async(req,res)=>{
    try {
        const requestId=validateRequest(req,res);
        if(!requestId) return;

        const allowedFields=["marks"];
        const unexpectedFields=Object.keys(req.body).filter(
            field=>!allowedFields.includes(field)
        );

        if(unexpectedFields.length>0) {
            return res.status(400).json({
                error:"Unexpected fields received",
                fields:unexpectedFields
            });
        }

        const {marks}=req.body;

        if(
            !Array.isArray(marks) ||
            marks.length===0 ||
            marks.length>100 ||
            !marks.every(mark=>
                typeof mark==="number" &&
                Number.isFinite(mark) &&
                mark>=0 &&
                mark<=100
            )
        ) {
            return res.status(400).json({error:"Invalid marks"});
        }

        const result={
            average:marks.reduce((sum,mark)=>sum+mark,0)/marks.length,
            execution:"REMOTE"
        };

        return res.json(await processIdempotentRequest(
            requestId,req.body,result
        ));
    }
    catch(error) {
        if(error.status===409) {
            return res.status(409).json({error:error.message});
        }

        console.error("Server error:",error);
        return res.status(500).json({error:"Internal server error"});
    }
});

app.post("/fitness-summary",async(req,res)=>{
    try {
        const requestId=validateRequest(req,res);
        if(!requestId) return;

        const allowedFields=["steps","duration"];
        const unexpectedFields=Object.keys(req.body).filter(
            field=>!allowedFields.includes(field)
        );

        if(unexpectedFields.length>0) {
            return res.status(400).json({
                error:"Unexpected fields received",
                fields:unexpectedFields
            });
        }

        const {steps,duration}=req.body;

        if(!Number.isInteger(steps) || steps<0 || steps>100000) {
            return res.status(400).json({error:"Invalid steps"});
        }

        if(!Number.isInteger(duration) || duration<1 || duration>1440) {
            return res.status(400).json({error:"Invalid duration"});
        }

        const result={steps,duration,execution:"REMOTE"};

        return res.json(await processIdempotentRequest(
            requestId,{steps,duration},result
        ));
    }
    catch(error) {
        if(error.status===409) {
            return res.status(409).json({error:error.message});
        }

        console.error("Fitness server error:",error);
        return res.status(500).json({error:"Internal server error"});
    }
});

app.get("/api/applications",async(req,res)=>{
    try {
        const [rows]=await jobTrackerDb.execute(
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
        const requestId=validateRequest(req,res);
        if(!requestId) return;

        const allowedFields=[
            "company","role","location","applicationDate",
            "status","interviewDate","interviewRound","followUpDate"
        ];

        const unexpected=Object.keys(req.body).filter(
            field=>!allowedFields.includes(field)
        );

        if(unexpected.length>0) {
            return res.status(400).json({
                error:"Unexpected fields received",
                fields:unexpected
            });
        }

        const error=validateApplication(req.body);
        if(error) return res.status(400).json({error});

        const {
            company,role,location,applicationDate,status,
            interviewDate,interviewRound,followUpDate
        }=req.body;

        const requestData={
            company:company.trim(),
            role:role.trim(),
            location:location || "",
            applicationDate:applicationDate || null,
            status,
            interviewDate:interviewDate || null,
            interviewRound:interviewRound || "",
            followUpDate:followUpDate || null
        };

        const existing=await findExistingRequest(requestId);

        if(existing) {
            const storedData=parseStoredJSON(existing.request_data);

            if(canonicalJSON(storedData)!==canonicalJSON(requestData)) {
                return res.status(409).json({
                    error:"Request ID reused with different data"
                });
            }

            return res.status(200).json(parseStoredJSON(existing.result));
        }

        const connection=await jobTrackerDb.getConnection();

        try {
            await connection.beginTransaction();

            const [insertResult]=await connection.execute(
                `INSERT INTO applications
                (company,role,location,applicationDate,status,
                interviewDate,interviewRound,followUpDate)
                VALUES(?,?,?,?,?,?,?,?)`,
                [
                    requestData.company,
                    requestData.role,
                    requestData.location,
                    requestData.applicationDate,
                    requestData.status,
                    requestData.interviewDate,
                    requestData.interviewRound,
                    requestData.followUpDate
                ]
            );

            const result={
                message:"Application created",
                id:insertResult.insertId
            };

            await connection.commit();

            await db.execute(
                "INSERT INTO processed_requests (request_id,request_data,result) VALUES (?,?,?)",
                [requestId,JSON.stringify(requestData),JSON.stringify(result)]
            );

            return res.status(201).json(result);
        }
        catch(error) {
            await connection.rollback();
            throw error;
        }
        finally {
            connection.release();
        }
    }
    catch(error) {
        if(error.code==="ER_DUP_ENTRY") {
            return res.status(409).json({
                error:"Duplicate request"
            });
        }

        console.error("Create application error:",error);
        res.status(500).json({error:"Unable to create application"});
    }
});

app.post("/api/applications/update",async(req,res)=>{
    try {
        const requestId=validateRequest(req,res);
        if(!requestId) return;

        const allowedFields=[
            "id","company","role","location","applicationDate",
            "status","interviewDate","interviewRound","followUpDate"
        ];

        const unexpected=Object.keys(req.body).filter(
            field=>!allowedFields.includes(field)
        );

        if(unexpected.length>0) {
            return res.status(400).json({
                error:"Unexpected fields received",
                fields:unexpected
            });
        }

        const error=validateApplication(req.body);
        if(error) return res.status(400).json({error});

        const {
            id,company,role,location,applicationDate,status,
            interviewDate,interviewRound,followUpDate
        }=req.body;

        if(!Number.isSafeInteger(id) || id<=0) {
            return res.status(400).json({error:"Invalid application ID"});
        }

        const requestData={
            id,
            company:company.trim(),
            role:role.trim(),
            location:location || "",
            applicationDate:applicationDate || null,
            status,
            interviewDate:interviewDate || null,
            interviewRound:interviewRound || "",
            followUpDate:followUpDate || null
        };

        const existing=await findExistingRequest(requestId);

        if(existing) {
            const storedData=parseStoredJSON(existing.request_data);

            if(canonicalJSON(storedData)!==canonicalJSON(requestData)) {
                return res.status(409).json({
                    error:"Request ID reused with different data"
                });
            }

            return res.json(parseStoredJSON(existing.result));
        }

        const [result]=await jobTrackerDb.execute(
            `UPDATE applications SET
            company=?,role=?,location=?,applicationDate=?,status=?,
            interviewDate=?,interviewRound=?,followUpDate=?
            WHERE id=?`,
            [
                requestData.company,
                requestData.role,
                requestData.location,
                requestData.applicationDate,
                requestData.status,
                requestData.interviewDate,
                requestData.interviewRound,
                requestData.followUpDate,
                id
            ]
        );

        if(result.affectedRows===0) {
            const [rows]=await jobTrackerDb.execute(
                "SELECT id FROM applications WHERE id=?",[id]
            );

            if(rows.length===0) {
                return res.status(404).json({error:"Application not found"});
            }
        }

        const responseData={message:"Application updated"};

        await db.execute(
            "INSERT INTO processed_requests (request_id,request_data,result) VALUES (?,?,?)",
            [requestId,JSON.stringify(requestData),JSON.stringify(responseData)]
        );

        res.json(responseData);
    }
    catch(error) {
        if(error.code==="ER_DUP_ENTRY") {
            return res.status(409).json({error:"Duplicate request"});
        }

        console.error("Update application error:",error);
        res.status(500).json({error:"Unable to update application"});
    }
});

app.post("/api/applications/delete",async(req,res)=>{
    try {
        const requestId=validateRequest(req,res);
        if(!requestId) return;

        const allowedFields=["id"];
        const unexpected=Object.keys(req.body).filter(
            field=>!allowedFields.includes(field)
        );

        if(unexpected.length>0) {
            return res.status(400).json({
                error:"Unexpected fields received",
                fields:unexpected
            });
        }

        const {id}=req.body;

        if(!Number.isSafeInteger(id) || id<=0) {
            return res.status(400).json({error:"Invalid application ID"});
        }

        const requestData={id};

        const existing=await findExistingRequest(requestId);

        if(existing) {
            const storedData=parseStoredJSON(existing.request_data);

            if(canonicalJSON(storedData)!==canonicalJSON(requestData)) {
                return res.status(409).json({
                    error:"Request ID reused with different data"
                });
            }

            return res.json(parseStoredJSON(existing.result));
        }

        const [result]=await jobTrackerDb.execute(
            "DELETE FROM applications WHERE id=?",[id]
        );

        if(result.affectedRows===0) {
            return res.status(404).json({error:"Application not found"});
        }

        const responseData={
            message:"Application deleted",
            id
        };

        await db.execute(
            "INSERT INTO processed_requests (request_id,request_data,result) VALUES (?,?,?)",
            [requestId,JSON.stringify(requestData),JSON.stringify(responseData)]
        );

        res.json(responseData);
    }
    catch(error) {
        if(error.code==="ER_DUP_ENTRY") {
            return res.status(409).json({error:"Duplicate request"});
        }

        console.error("Delete application error:",error);
        res.status(500).json({error:"Unable to delete application"});
    }
});

const PORT=process.env.PORT || 3000;

app.listen(PORT,()=>{
    console.log("DataShadow server running on port "+PORT);
});

