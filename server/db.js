import mysql from "mysql2/promise";

const db=mysql.createPool({
    host:"localhost",
    user:"root",
    password:"17@CJDKdu",
    database:"datashadow_db",
    waitForConnections:true,
    connectionLimit:10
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