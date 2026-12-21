const mysql = require("mysql2");

const con = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "volunmatch"
});

con.connect(function(err) {
    if (err) {
        console.error("Database connection failed:", err.code);
    } else {
        console.log("Connected to VolunMatch database!");
    }
});

module.exports = con;
