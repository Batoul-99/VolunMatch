const express = require("express");
const router = express.Router();

const OpportunityBLL = require("../../BLL/OpportunityBLL");
const ApplicationBLL = require("../../BLL/ApplicationBLL");
const ShiftBLL = require("../../BLL/ShiftBLL");
const AttendanceBLL = require("../../BLL/AttendanceBLL");

const NotificationService = require("../../BLL/NotificationService");


function requireOrganizer(req, res, next) {

    if (!req.session.userID) {
        return res.redirect("/login");
    }

    if (req.session.role !== "Organizer") {
        return res.send("Access denied");
    }

    next();
}


router.get("/organizer/dashboard",requireOrganizer, (req, res) => {
    res.render("organizer/dashboard");
});



router.get("/organizer/opportunities/create", requireOrganizer,(req, res) => {
    res.render("organizer/createOpportunity");
});


// Process the Create Opportunity form
router.post("/organizer/opportunities/create", requireOrganizer, (req, res) => {

    const organizerID = req.session.userID;

    const title = req.body.title;
    const description = req.body.description;
    const category = req.body.category;
    const location = req.body.location;

    OpportunityBLL.createOpportunity( organizerID , title , description ,category, location, function(err, createResult){ 
    
            if (err) {
                return res.send("Database Error");
            }

            if (createResult.success === false) {
                req.session.message = createResult.message;
                req.session.messageType = "error";

                return res.redirect("/organizer/opportunities/create");
            }


                    const opportunity = {
                        title: title,
                        category: category,
                        location: location
                    };

                    NotificationService.notifyVolunteersNewOpportunity(opportunity,function(emailErr, emailResult){
                            if(emailErr){
                                console.log("Email Error:", emailErr);
                                req.session.message ="Opportunity created successfully, but email notification failed.";
                                req.session.messageType = "error";

                                return res.redirect("/organizer/opportunities");
                            }

                    req.session.message = emailResult.message;
                    req.session.messageType = "success";
                    res.redirect("/organizer/opportunities");
                        });
                
        }
    );
});


router.get("/organizer/opportunities", requireOrganizer, (req, res) => {

    const organizerID = req.session.userID;

    OpportunityBLL.getOrganizerOpportunities(organizerID, function(err, opportunities) {

        if (err) {
            res.send("Database Error");
        }
        else {
            res.render("organizer/opportunities", { opportunities: opportunities });
        }//this line:
        //Opens the EJS page organizer/opportunities.ejs as usual
       //Sends the retrieved database records to that page under the variable name opportunities.

    });
});

//The GET route retrieves the existing opportunity and displays the edit form.
router.get("/organizer/opportunities/edit/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID; //this one is to identify the opportunity the organizer selecteed(retrieve info from URL)
    const organizerID = req.session.userID;  //here we use session to identify the organizer

    OpportunityBLL.getOpportunityForEdit(opportunityID, organizerID, function(err, editResult) {

        if (err) {
            res.send("Database Error");
        }
        else if (editResult.success === false) {
            res.send(editResult.message);
        }
        else {
            res.render("organizer/editOpportunity", { //displays the edit form 
                opportunity: editResult.opportunity
            });
        }

    });
});



router.post("/organizer/opportunities/edit/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID;
    const organizerID = req.session.userID;

    const title = req.body.title;
    const description = req.body.description;
    const category = req.body.category;
    const location = req.body.location;

    OpportunityBLL.editOpportunity(opportunityID, organizerID, title, description, category, location, function(err, editResult) {
            if (err) {
                res.send("Database Error");
            }
            else if (editResult.success === false) {
                 req.session.message = editResult.message;
                req.session.messageType = "error";
                return res.redirect("/organizer/opportunities/edit/" + opportunityID);
            }
            else {
              req.session.message = "Opportunity updated successfully!";
                req.session.messageType = "success";
                res.redirect("/organizer/opportunities");
            }//This automatically takes the organizer back to the list, where they can see their updated opportunity.
            //No need to create another page just to display a success message.



        }
    );
});



router.post("/organizer/opportunities/close/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID;
    const organizerID = req.session.userID;

    OpportunityBLL.closeOpportunity(opportunityID, organizerID, function(err, closeResult) {

        if (err) {
            return res.send("Database Error");
        }

        if (closeResult.success === false) {
            req.session.message = closeResult.message;
            req.session.messageType = "error";
            return res.redirect("/organizer/opportunities");
        }

        req.session.message = "Opportunity closed successfully!";
        req.session.messageType = "success";

        res.redirect("/organizer/opportunities");

    });
});

//why sometimes we put app.get and sometimes app.post
//GET retrieves information or displays pages.
//POST submits an action that changes information.

router.get("/organizer/shifts/create/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID;
    const organizerID = req.session.userID;

    OpportunityBLL.getOpportunityForEdit(opportunityID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
            return res.send(result.message);
        }

        if (result.opportunity.status === "Closed") {
            return res.send("Cannot create a shift for a closed opportunity.");
        }

        res.render("organizer/createShift", {
            opportunity: result.opportunity
        });

    });
});


router.post("/organizer/shifts/create/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID;
    const organizerID = req.session.userID;

    const shiftDate = req.body.shiftDate;
    const startTime = req.body.startTime;
    const endTime = req.body.endTime;
    const capacity = req.body.capacity;

    ShiftBLL.createShift(opportunityID, organizerID, shiftDate, startTime, endTime, capacity, function(err, createResult) {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        if (createResult.success === false) {
                req.session.message = createResult.message;
                req.session.messageType = "error";

                return res.redirect("/organizer/shifts/create/" + opportunityID);
        }

            req.session.message = "Shift created successfully!";
            req.session.messageType = "success";

            res.redirect("/organizer/shifts/" + opportunityID);

    });
});



router.get("/organizer/shifts/:opportunityID", requireOrganizer, (req, res) => {

    const opportunityID = req.params.opportunityID;
    const organizerID = req.session.userID;

    ShiftBLL.getShifts(opportunityID, organizerID, function(err, result) {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        if (result.success === false) {
            return res.send(result.message);
        }

        res.render("organizer/shifts", {
            opportunity: result.opportunity,
            shifts: result.shifts
        });

    });
});

router.get("/organizer/shifts/edit/:shiftID", requireOrganizer, (req, res) => {

    const shiftID = req.params.shiftID;
    const organizerID = req.session.userID;

    ShiftBLL.getShiftForEdit(shiftID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
            return res.send(result.message);
        }

        res.render("organizer/editShift", {
            shift: result.shift
        });

    });
});

router.post("/organizer/shifts/edit/:shiftID", requireOrganizer, (req, res) => {

    const shiftID = req.params.shiftID;
    const organizerID = req.session.userID;
    const shiftDate = req.body.shiftDate;
    const startTime = req.body.startTime;
    const endTime = req.body.endTime;
    const capacity = req.body.capacity;

    ShiftBLL.editShift(shiftID, organizerID, shiftDate, startTime, endTime, capacity, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
                req.session.message = result.message;
                req.session.messageType = "error";

                return res.redirect("/organizer/shifts/edit/" + shiftID);
        }
            req.session.message = "Shift updated successfully!";
            req.session.messageType = "success";

            res.redirect("/organizer/shifts/" + result.opportunityID); //redirect to view the shifts of a specififc opportunity that was passed from bll by result.shift.opportunityID

    });
});

router.post("/organizer/shifts/close/:shiftID", requireOrganizer, (req, res) => { // dont need a seperate page for closing a shift only a post route 

    const shiftID = req.params.shiftID;
    const organizerID = req.session.userID;

    ShiftBLL.closeShift(shiftID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
            req.session.message = result.message;
            req.session.messageType = "error";

            return res.redirect(req.get("referer") || "/organizer/opportunities");
        }

        req.session.message = "Shift closed successfully!";
        req.session.messageType = "success";

        res.redirect("/organizer/shifts/" + result.opportunityID);

    });
});


router.get("/organizer/applications/:shiftID", requireOrganizer, (req, res) => { //we need applications belonging to a specific shift

    const shiftID = req.params.shiftID;
    const organizerID = req.session.userID;

    ApplicationBLL.getApplications(shiftID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
            return res.send(result.message);
        }

        res.render("organizer/applications", {
            shift: result.shift,
            applications: result.applications
        });

    });
});

router.post("/organizer/applications/accept/:applicationID", requireOrganizer, (req, res) => {

    const applicationID = req.params.applicationID;
    const organizerID = req.session.userID;

    ApplicationBLL.acceptApplication(applicationID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {

            req.session.message = result.message;
            req.session.messageType = "error";

            return res.redirect("/organizer/opportunities");
        }

        req.session.message = result.message;
        req.session.messageType = "success";

        res.redirect("/organizer/applications/" + result.shiftID);

    });
});



router.post("/organizer/applications/decline/:applicationID", requireOrganizer, (req, res) => {

    const applicationID = req.params.applicationID;
    const organizerID = req.session.userID;

    ApplicationBLL.declineApplication(applicationID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {

            req.session.message = result.message;
            req.session.messageType = "error";

            return res.redirect("/organizer/opportunities");
        }

        req.session.message = result.message;
        req.session.messageType = "success";

        res.redirect("/organizer/applications/" + result.shiftID);

    });
});


router.get("/organizer/attendance/:shiftID", requireOrganizer, (req, res) => {

    const shiftID = req.params.shiftID;
    const organizerID = req.session.userID;

    AttendanceBLL.getAttendance(shiftID, organizerID, function(err, result) {

        if (err) {
            return res.send("Database Error");
        }

        if (result.success === false) {
            req.session.message = result.message;
            req.session.messageType = "error";

            return res.redirect("/organizer/opportunities");
        }

        res.render("organizer/attendance", {
            shift: result.shift,
            volunteers: result.volunteers
        });

    });
});


router.post("/organizer/attendance/mark/:applicationID", requireOrganizer, (req, res) => {

    const applicationID = req.params.applicationID;
    const organizerID = req.session.userID;
    const attendanceStatus = req.body.attendanceStatus;

    AttendanceBLL.markAttendance(
        applicationID,
        organizerID,
        attendanceStatus,
        function(err, result) {

            if (err) {
                return res.send("Database Error");
            }

            if (result.success === false) {
                req.session.message = result.message;
                req.session.messageType = "error";

                return res.redirect("/organizer/opportunities");
            }

            req.session.message = result.message;
            req.session.messageType = "success";

            res.redirect("/organizer/attendance/" + result.shiftID);

        }
    );
});





module.exports = router;