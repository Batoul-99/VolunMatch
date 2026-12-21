const con = require("./DBConnection");


function addShift(opportunityID, shiftDate, startTime, endTime, capacity, callback) {

    const sql = "INSERT INTO shifts (opportunityID, shiftDate, startTime, endTime, capacity) VALUES (?, ?, ?, ?, ?)";

    con.query(sql, [opportunityID, shiftDate, startTime, endTime, capacity], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}

function getShiftByID(shiftID, organizerID, callback) {

    const sql = `SELECT shifts.*
                 FROM shifts, opportunities
                 WHERE shifts.opportunityID = opportunities.opportunityID
                 AND shifts.shiftID = ?
                 AND opportunities.organizerID = ?`;

    con.query(sql, [shiftID, organizerID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result[0]);

    });
}


function updateShift(shiftID, shiftDate, startTime, endTime, capacity, callback) {

    const sql = "UPDATE shifts SET shiftDate = ?, startTime = ?, endTime = ?, capacity = ? WHERE shiftID = ?";

    con.query(sql, [shiftDate, startTime, endTime, capacity, shiftID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result);

    });
}

function getShiftsByOpportunity(opportunityID, callback) {

    const sql = "SELECT * FROM shifts WHERE opportunityID = ?";

    con.query(sql, [opportunityID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}


//added batoul
function getOpenShiftsByOpportunity_V(opportunityID, callback){
    const sql ="SELECT * FROM shifts WHERE opportunityID=? and status=?";

    con.query(sql , [opportunityID, 'Open'], function(err , result){
        if(err)
            callback(err, null);
        else
            callback(null , result);
    });
}
//added batoul modified by reem to to prevent volunteers from applying when The shift is full ,The parent opportunity is closed.
function getOpenShiftByID(shiftID, callback) {

    const sql = `SELECT shifts.*
                 FROM shifts, opportunities
                 WHERE shifts.opportunityID = opportunities.opportunityID
                 AND shifts.shiftID = ?
                 AND shifts.status = 'Open'
                 AND opportunities.status = 'Open'`;

    con.query(sql, [shiftID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}

function closeShift(shiftID, callback) {

    const sql = "UPDATE shifts SET status = 'Closed' WHERE shiftID = ?";

    con.query(sql, [shiftID], function(err, result) {

        if (err)
            callback(err, null);
        else
            callback(null, result);

    });
}

module.exports ={getOpenShiftsByOpportunity_V , getOpenShiftByID , addShift , getShiftsByOpportunity , getShiftByID, updateShift,closeShift};