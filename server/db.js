
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db=mysql.createPool({
    host:process.env.DB_HOST || "localhost",
    user:process.env.DB_USER || "root",
    password:process.env.DB_PASSWORD,
    database:process.env.DB_NAME || "datashadow_db",
    waitForConnections:true,
    connectionLimit:10,
    queueLimit:0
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
