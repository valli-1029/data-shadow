
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db=mysql.createPool({
    host:process.env.DB_HOST || "localhost",
    port:Number(process.env.DB_PORT || 3306),
    user:process.env.DB_USER || "root",
    password:process.env.DB_PASSWORD,
    database:process.env.DB_NAME || "datashadow_db",
    waitForConnections:true,
    connectionLimit:10,
    queueLimit:0,
    ssl:process.env.DB_SSL==="true" ? {
        minVersion:"TLSv1.2"
    } : undefined
});

db.getConnection()
.then(connection=>{
    console.log("MySQL connected successfully");
    connection.release();
})
.catch(error=>{
    console.log("MySQL connection failed:",error.message);
});

export {db};
