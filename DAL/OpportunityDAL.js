
const con = require("./DBConnection");

//ADD OPPORTUNITY
function addOpportunity(organizerID, title, description, category, location, callback) {

    const sql = "INSERT INTO opportunities (organizerID, title, description, category, location) VALUES (?, ?, ?, ?, ?)";

    con.query(sql, [organizerID, title, description, category, location], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}

//LOAD OPPORTUNITIES FOR ORGANIZER
function getOpportunitiesByOrganizer(organizerID, callback){
    const sql = "SELECT * FROM opportunities WHERE organizerID = ? ORDER BY createdAt DESC";

    con.query(sql, [organizerID], function(err, result){
        if(err){
            callback(err, null);
        }

        else{
            callback(null, result);
        }
    });
}

//EDITING OPPORTUNITY
function updateOpportunity(opportunityID, organizerID ,title,description, category, location, callback){
    const sql = "UPDATE opportunities SET title = ?, description = ?, category = ? , location = ?  WHERE opportunityID = ? AND organizerID = ?";

    con.query(sql , [title,description, category, location, opportunityID ,organizerID], function(err , result){
        if(err){
            callback(err , null);
        }

        else{
            callback(null, result);
        }
    });

}

//did this function because what if we want to retrieve a specific opportunity?
// in the previous " getOpportunitiesByOrganizer"
//it returns an array of opportunities not 1 opportunity 
function getOpportunityByID(opportunityID, organizerID, callback) {

    const sql = "SELECT * FROM opportunities WHERE opportunityID = ? AND organizerID = ?";

    con.query(sql, [opportunityID, organizerID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result[0]); //result[0] here because we are retrieving one specofoc opprotunity
        }

    });
}

//closing or opening an opportunity

function updateOpportunityStatus(opportunityID, organizerID, callback) {

    const sql = "UPDATE opportunities SET status = 'Closed' WHERE opportunityID = ? AND organizerID = ? AND status = 'Open'";

    con.query(sql, [opportunityID, organizerID], function(err, result) {

        if (err) {
            callback(err, null);
        }
        else {
            callback(null, result);
        }

    });
}


function getOpenOpportunities(callback){
    const sql="SELECT * FROM opportunities WHERE status =?";
    con.query(sql , ['Open'], function(err, result){

        if(err)
            callback(err, null);
        else
            callback(null , result);

    });
}

//here to get an opportunit by ID to view it's details (Volunteer route)
function getOpportunityByID_V(opportunityID , callback){
    const sql ="SELECT * FROM opportunities WHERE opportunityID =? AND status =?";

    con.query(sql ,[opportunityID, 'Open'],function(err, result){
        if(err)
            callback(err, null);
        else
            callback(null , result);
    });
}




module.exports = { addOpportunity, getOpportunitiesByOrganizer, updateOpportunity , getOpportunityByID,updateOpportunityStatus,getOpenOpportunities,getOpportunityByID_V};
