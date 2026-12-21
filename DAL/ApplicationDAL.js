const con = require("./DBConnection");


function CheckApplicationExistance(volunteerID , shiftID , callback){
    const sql ="SELECT * FROM applications WHERE volunteerID =? AND shiftID=?";
    con.query(sql, [volunteerID , shiftID] , function(err, result){
        if(err)
            callback(err, null);
        else
            callback(null , result);

    });

}

function addApplication(volunteerID , shiftID , callback){
    const sql ="INSERT INTO applications (volunteerID, shiftID) VALUES (?,?)";
    con.query(sql , [volunteerID, shiftID], function(err, result){
        if(err)
            callback(err, null);
        else
            callback(null , result);
    });

}

//added reem
function getApplicationsByShift(shiftID, callback) {
    const sql = `SELECT applications.*, users.firstName,
                users.lastName, users.email
                 FROM applications, users
                 WHERE applications.volunteerID = users.userID
                 AND applications.shiftID = ?`;

    con.query(sql, [shiftID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result);

    });
}

function getVolunteerApplications(volunteerID , callback){

    const sql="SELECT applications.applicationID , applications.status, applications.appliedAt , shifts.shiftID,  shifts.shiftDate, shifts.startTime , shifts.endTime,opportunities.opportunityID, opportunities.title, opportunities.category,opportunities.location "
    +"FROM applications JOIN shifts ON applications.shiftID = shifts.shiftID JOIN opportunities ON shifts.opportunityID = opportunities.opportunityID WHERE applications.volunteerID = ? ORDER BY applications.appliedAt DESC";

    con.query(sql , [volunteerID], function(err, result){

        if(err)
            callback(err, null);

        else
            callback(null , result);
    });
}

function getApplicationByID(applicationID, organizerID, callback) {

    const sql = `SELECT applications.*,
                        shifts.capacity,
                        shifts.status AS shiftStatus,
                        opportunities.status AS opportunityStatus,
                        users.firstName,
                        users.lastName,
                        users.email,
                        opportunities.title,
                        opportunities.location,
                        shifts.shiftDate,
                        shifts.startTime,
                        shifts.endTime
                 FROM applications, shifts, opportunities, users
                 WHERE applications.shiftID = shifts.shiftID
                 AND shifts.opportunityID = opportunities.opportunityID
                 AND applications.volunteerID = users.userID
                 AND applications.applicationID = ?
                 AND opportunities.organizerID = ?`;

    con.query(sql, [applicationID, organizerID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result[0]);

    });
}

function countAcceptedApplications(shiftID, callback) {

    const sql = `SELECT COUNT(*) AS acceptedCount
                 FROM applications
                 WHERE shiftID = ?
                 AND status = 'Accepted'`;

    con.query(sql, [shiftID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result[0].acceptedCount); //cuz we only need to return the number

    });
}


function acceptApplication(applicationID, callback) {

    const sql = `UPDATE applications
                 SET status = 'Accepted'
                 WHERE applicationID = ?
                 AND status = 'Pending'`;

    con.query(sql, [applicationID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result);

    });
}



function declineApplication(applicationID, callback) {

    const sql = `UPDATE applications
                 SET status = 'Declined'
                 WHERE applicationID = ?
                 AND status = 'Pending'`;

    con.query(sql, [applicationID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result);

    });
}





module.exports ={CheckApplicationExistance, addApplication, getApplicationsByShift, getVolunteerApplications, getApplicationByID,countAcceptedApplications ,acceptApplication, declineApplication};