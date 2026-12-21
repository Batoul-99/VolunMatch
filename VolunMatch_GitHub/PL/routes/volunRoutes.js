const express = require("express");
const router = express.Router();

const OpportunityBLL = require("../../BLL/OpportunityBLL");
const ApplicationBLL = require("../../BLL/ApplicationBLL");
const UserBLL = require("../../BLL/UserBLL");

//here it will be used as middleware in every volunteer-only route
function requireVolunteer(req, res, next){

    if(!req.session.userID)
        return res.redirect("/login");

    if(req.session.role !== "Volunteer")
        return res.send("Access Denied!");
        
    next();
}


//Volunteer Dashboard
router.get("/volunteer/dashboard", requireVolunteer, (req, res)=>{
    res.render("volunteer/dashboard");

});


//Browse all open opportunities
router.get("/volunteer/opportunities", requireVolunteer, (req, res)=>{
    OpportunityBLL.getOpenOpportunities((err, opportunities)=>{

        if(err)
            res.send("Database Error.");

        else{
            res.render("volunteer/opportunities", {
                opportunities: opportunities
            });

        }

    });

});


//view details for an opportunity
router.get("/volunteer/opportunities/:opportunityID", requireVolunteer, (req, res)=>{
    const opportunityID = req.params.opportunityID;
    const volunteerID = req.session.userID;

    OpportunityBLL.CheckOpportunityDetails(opportunityID, (err, oppDetails)=>{
        if(err)
            res.send("Database Error.");

        else if(oppDetails.success !== true)
            res.send(oppDetails.message);

        else{
            ApplicationBLL.getVolunteerApplications(volunteerID,function(err, applications){
                    if(err)
                        res.send("Database Error.");

                    else{
                        res.render("volunteer/opportunityDetails", {
                            opportunity: oppDetails.opportunity,
                            shifts: oppDetails.shifts,
                            applications: applications
                        });
                    }
                });
        }
    });
});

//when the volunteer applies to a shift
router.post("/volunteer/apply/:shiftID", requireVolunteer, (req, res)=>{

    const shiftID = req.params.shiftID;
    const volunteerID = req.session.userID;

    ApplicationBLL.applyToShift(volunteerID,shiftID,(err, applicationResult)=>{
            if(err)
                return res.send("Database Error.");

            //save the message temporarily in the session
            req.session.message = applicationResult.message;

            if(applicationResult.success === true)
                req.session.messageType = "success";
            else
                req.session.messageType = "error";

            //return volunteer to the page where Apply was clicked
            res.redirect(req.get("referer") || "/volunteer/opportunities");

        });

});


//My Applications
router.get("/volunteer/applications", requireVolunteer, (req, res)=>{
    const volunId = req.session.userID;

    ApplicationBLL.getVolunteerApplications(volunId, (err, appResult)=>{

        if(err)
            res.send("Database Error.")

        else 
            res.render("volunteer/applications", {
            applications:appResult 
        });
    });


});


//Volunteer Profile
router.get("/volunteer/profile", requireVolunteer, (req, res)=>{

    const volunteerID = req.session.userID;

    UserBLL.getVolunteerProfile(volunteerID,function(err, profileResult){
            if(err)
                return res.send("Database Error.");
            
            if(profileResult.success === false){
                return res.send(profileResult.message);
            }

            res.render("volunteer/profile", {
                volunteer: profileResult.volunteer,
                history: profileResult.history,
                totalHours: profileResult.totalHours
            });

        });

});


module.exports = router;