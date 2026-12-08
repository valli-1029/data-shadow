import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const jobTrackerDb=mysql.createPool({
    host:process.env.DB_HOST || "localhost",
    user:process.env.DB_USER || "root",
    password:process.env.DB_PASSWORD,
    database:"job_tracker_db",
    waitForConnections:true,
    connectionLimit:10,
    queueLimit:0,
    dateStrings:true
});

jobTrackerDb.getConnection()
.then(connection=>{
    console.log("Job Tracker database connected");
    connection.release();
})
.catch(error=>{
    console.log("Job Tracker database connection failed:",error.message);
});

export {jobTrackerDb};