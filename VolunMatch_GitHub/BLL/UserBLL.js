const { hashPassword, verifyPassword } = require("./PasswordHasher");
const UserDAL = require("../DAL/UserDAL");
const AttendanceDAL = require("../DAL/AttendanceDAL");
//contains the function exported by DAL we imported them in BLL 

function login(email , targetPassword, callback){

UserDAL.getUserByEmail(email , function(err, result){

    if(err)
        callback(err, null);

    // empty : email not found 
    else if(result.length ===0){
        callback(null,{
            success:false,
            message: "Email not found"
        });
    }

    //email found , password is true or not ??
    else{
        const user = result[0];
        
        if(!verifyPassword(targetPassword, user.password)){
            callback(null, {
                success: false,
                message: "Wrong password"
            });

        }

        else{
            callback(null ,{
                success: true,
                user : user
            });
        }
    }
});
}

function signup(fn, ln , email , password ,callback){ //callback to PL
    const role="Volunteer";
    if (typeof password !== "string" || password.length === 0) {
        return callback(null, { success: false, message: "A password is required." });
    }
    UserDAL.getUserByEmail(email,(err, result)=>{



        if(err)
            callback(err, null);
        
        else if(result.length >0){
            callback(null ,{
                success :false,
                message: "This user(email) already exists."
            });
        }

        else{



            UserDAL.addUser(fn , ln , email , hashPassword(password) , role ,(err, result)=>{


        if(err)
           callback(err, null);
        
        else if(result.affectedRows === 0){
            callback(null , {
                success: false,
                message: "something went wrong!"
            });
        }

        else{
            callback(null ,{
                success:true,
                message:"User added successfully!"
            });
        }
            

    });
            
        }
    });
  
}

function getVolunteerProfile(volunteerID, callback){
    UserDAL.getUserByID(volunteerID, function(err, userResult){
        if(err)
            callback(err, null);

        else if(userResult.length === 0){

            callback(null, {
                success: false,
                message: "Volunteer not found."
            });

        }

        else{

            const volunteer = userResult[0];

            AttendanceDAL.getVolunteerHistory(volunteerID,function(err, historyResult){
                    if(err)
                        callback(err, null);
                    
                    else{
                        AttendanceDAL.getVolunteerTotalHours(volunteerID,function(err, hoursResult){
                                if(err){
                                    callback(err, null);
                                }

                                else{

                                    callback(null, {
                                        success: true,
                                        volunteer: volunteer,
                                        history: historyResult,
                                        totalHours: hoursResult[0].totalHours
                                    });

                                }

                            })
                    }
                });
        }

    });
}

module.exports= {login , signup, getVolunteerProfile};

//make both functions available to server.js

//Each DAL call has its own callback.
// The BLL waits for those results before calling the PL's callback.