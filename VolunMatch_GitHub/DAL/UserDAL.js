//importing connection con after we exported it in the db connection 
const con = require("./DBConnection");


//now I am creating a function receives another function as a parameter
/*
“What is a callback?”
A callback is a function passed as a parameter to another function
so it can be executed later when an asynchronous operation, such as a database query, is completed

In getAllUsers, the BLL passes a callback function to the DAL. The DAL executes the SQL query
and when MySQL returns the result
the DAL calls the callback with either an error or the returned users.
*/


function getAllUsers(callback){
    const sql ="SELECT userID, firstName, lastName, email, role FROM users";

    console.log("DAL addUser called");
    //executing a query using our db connection 
    //function(err, result) will be executed when MySQL finishes 
    //A callback is a function I give to another function so it can execute it later when its work is finished

    con.query(sql,function(err, result){

        if(err){
            console.log("MYSQL INSERT ERROR:", err);
            callback(err, null);
        }
        else{
             console.log("User lookup succeeded.");
            callback(null, result);
        }
    })
}

function getUserByEmail(email, callback){ //callback to BLL
    const sql ="SELECT * FROM users WHERE email=?";

    //executing a query using our db connection 
    //function(err, result) will be executed when MySQL finishes 
    //A callback is a function I give to another function so it can execute it later when its work is finished

    con.query(sql, [email], function(err, result){ //[email] comtaisn the email passed in placeholder
                                                  // result is what the sql returns
        if(err){
            callback(err, null);
        }
        else{
            callback(null, result); //callback to BLL
        }
    })
}

function addUser(fn , ln , email , password , role , callback){
    const sql="INSERT INTO users(firstName , lastName , email , password , role) VALUES(?,?,?,?,?)";

    con.query(sql,[fn , ln , email, password, role], function(err, result){
        if(err)
            callback(err,null);

        else
            callback(null , result);
    });
}


function getUserByID(userID, callback){

    const sql ="SELECT userID, firstName, lastName, email, role FROM users WHERE userID = ?";

    con.query(sql, [userID], function(err, result){
        if(err)
            callback(err, null);

        else
            callback(null, result);

    });
}

function getVolunteerEmails(callback){
    const sql = "SELECT email FROM users WHERE role = ?";
    con.query(sql, ["Volunteer"], function(err, result){
        if(err)
            callback(err, null);

        else
            callback(null, result);

    });
}

// in order to let BLL call this function
module.exports ={ getAllUsers , getUserByEmail, addUser, getUserByID, getVolunteerEmails};