const con = require("./DBConnection");

function getVolunteerHistory(volunteerID, callback){

    const sql ="SELECT attendance.attendanceStatus, attendance.hoursCompleted, opportunities.title, opportunities.category, opportunities.location, shifts.shiftDate, shifts.startTime, shifts.endTime FROM attendance " +
         "JOIN applications ON attendance.applicationID = applications.applicationID " +
        "JOIN shifts ON applications.shiftID = shifts.shiftID " +
        "JOIN opportunities ON shifts.opportunityID = opportunities.opportunityID " +
        "WHERE applications.volunteerID = ? " +
        "ORDER BY shifts.shiftDate DESC";

    con.query(sql, [volunteerID], function(err, result){
        if(err)
            callback(err, null);

        else
            callback(null, result);

    });
}

function getVolunteerTotalHours(volunteerID, callback){

    //COALESCE this it returns 0 instead of null if the answer was null 
    const sql ="SELECT COALESCE(SUM(attendance.hoursCompleted), 0) AS totalHours FROM attendance " +
        "JOIN applications ON attendance.applicationID = applications.applicationID " +
        "WHERE applications.volunteerID = ? " +
        "AND attendance.attendanceStatus = 'Attended'";

    con.query(sql, [volunteerID], function(err, result){
        if(err)
            callback(err, null);

        else
            callback(null, result);

    });
}


function getAcceptedVolunteers(shiftID, callback) {

    const sql =`SELECT applications.*,
                    users.firstName,
                    users.lastName,
                    users.email,
                    attendance.attendanceStatus,
                    attendance.hoursCompleted
             FROM applications
             JOIN users
             ON applications.volunteerID = users.userID
             LEFT JOIN attendance
             ON applications.applicationID = attendance.applicationID
             WHERE applications.shiftID = ?
             AND applications.status = 'Accepted'`;
    con.query(sql, [shiftID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}


function getAttendanceByApplication(applicationID, callback) {

    const sql = "SELECT * FROM attendance WHERE applicationID = ?";

    con.query(sql, [applicationID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result[0]);
        }

    });
}


function addAttendance(applicationID, attendanceStatus, hoursCompleted, callback) {

    const sql = `INSERT INTO attendance
                 (applicationID, attendanceStatus, hoursCompleted)
                 VALUES (?, ?, ?)`;

    con.query(sql, [applicationID, attendanceStatus, hoursCompleted], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}

module.exports={getVolunteerHistory, getVolunteerTotalHours, getAcceptedVolunteers, addAttendance, getAttendanceByApplication};