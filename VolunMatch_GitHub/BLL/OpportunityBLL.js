const OpportunityDAL = require("../DAL/OpportunityDAL");
const ShiftDAL = require("../DAL/ShiftDAL");

//CREATING OPPORTUNITY 
function createOpportunity(organizerID , title , description , category , location , callback){


    //added: reem,  here it validates the fields ya3ne check if any info is missing
        if (!organizerID || !title || !description || !category || !location) {
        return callback(null, {
            success: false,
            message: "All fields are required."
        });
}
   //validation check
    if (description.length > 500) {
        return callback(null, {
            success: false,
            message: "Description cannot exceed 500 characters."
        });
    }

        OpportunityDAL.addOpportunity(organizerID, title, description, category, location, function(err, result){
            
            if (err) {
                return callback(err, null); //error occurred no result returned (null)
            }

            if (result.affectedRows === 0) {
                return callback(null, {
                    success: false,
                    message: "Opportunity could not be created."
                });
            }

            callback(null, {
                success: true,
                message: "Opportunity created successfully!",
                opportunityID: result.insertId //since opportunityID is AUTOINCREMENT sql generates a random id for it 
                                              //we are taking the id that sql generated and passing it back to the PL
                                             // why we might need it? because later we could redirect the user to THAT opportunity's detials page
                                            // example: result.insertId = 4  (insertID is a built in property when u execute an insert query)
            });

        }
    );
}


// VIEWING OPPORTUNITY
    function getOrganizerOpportunities(organizerID, callback){
        OpportunityDAL.getOpportunitiesByOrganizer(organizerID, function(err , result){

            if(err){
                callback(err, null);
            }

            else
                callback(null , result);

        });
    }



//EDITING OPPORTUNIY 
    function editOpportunity(opportunityID, organizerID, title , description, category, location, callback){

         if (!opportunityID || !organizerID || !title || !description || !category || !location) {
            return callback(null, { 
                success: false, 
                message: "All fields are required." });
         }

        if (description.length > 500) {
            return callback(null, { 
                success: false,
                 message: "Description cannot exceed 500 characters." });
        }

        OpportunityDAL.updateOpportunity(opportunityID, organizerID, title , description, category, location, function(err , result){


            if(err){
              return callback(err, null);
            }

            if(result.affectedRows === 0){
                 return callback(null, {
                    success: false,
                    message: "Opportunity not found."
                });
            }

             callback(null, {
                success: true,
                message: "Opportunity updated successfully!",
        });
    });
}

//corresponding BLL for getOpportunitybyID
function getOpportunityForEdit(opportunityID, organizerID, callback) {

    OpportunityDAL.getOpportunityByID(opportunityID, organizerID, function(err, opportunity) {

        if (err) {
            return callback(err, null);
        }

        if (!opportunity) { //if it doesnt exist
            return callback(null, {
                success: false,
                message: "Opportunity not found ."
            });
        }

        callback(null, {
            success: true,
            opportunity: opportunity // named it opportunity not result because the query is returning an object not an array (result[0])
        });

    });
}


function closeOpportunity(opportunityID, organizerID, callback) {

    if (!opportunityID || !organizerID) {
        return callback(null, {
            success: false,
            message: "Opportunity ID and Organizer ID are required."
        });
    }

    OpportunityDAL.updateOpportunityStatus(opportunityID, organizerID, function(err, result) {

        if (err) {
            return callback(err, null);
        }

        if (result.affectedRows === 0) { //no opportunity matched all three conditions in our UPDATE query.
            return callback(null, {
                success: false,
                message: "Opportunity not found, already closed, or access denied."
            });
        }

        callback(null, {
            success: true,
            message: "Opportunity closed successfully!"
        });

    });
}

function getOpenOpportunities(callback){
   OpportunityDAL.getOpenOpportunities(function(err, result){
        if(err)
            callback(err, null);

        else callback(null , result);
   });
}

function CheckOpportunityDetails (opportunityID, callback){
    OpportunityDAL.getOpportunityByID_V(opportunityID, function(err, OppResult){
        if(err)
            callback(err, null);
        else if (OppResult.length === 0){
            callback(null,{
                success : false,
                message: "Opportunity not found."
            });
        }

        else{
            const opportunity = OppResult[0];

            ShiftDAL.getOpenShiftsByOpportunity_V(opportunityID , function(err, shiftsResult){
                if(err)
                    callback(err, null);
                else {
                    callback(null ,{
                        success: true,
                        opportunity: opportunity,
                        shifts : shiftsResult
                    });
                }
            });
        }

    });
}
 






module.exports= {createOpportunity , getOrganizerOpportunities, editOpportunity , getOpportunityForEdit, closeOpportunity , getOpenOpportunities, CheckOpportunityDetails};

