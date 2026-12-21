const ApplicationDAL = require("../DAL/ApplicationDAL");
const ShiftDAL = require("../DAL/ShiftDAL");
const NotificationService = require("./NotificationService");
function applyToShift(volunteerID, shiftID, callback) {

    if (!volunteerID || !shiftID) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }

    ShiftDAL.getOpenShiftByID(shiftID, function(err, shiftResult) {

        if (err) {
            return callback(err, null);
        }

        if (shiftResult.length === 0) {
            return callback(null, {
                success: false,
                message: "Shift or opportunity is closed or does not exist."
            });
        }

        const shift = shiftResult[0];

        if (hasShiftStarted(shift.shiftDate, shift.startTime)) {
            return callback(null, {
                success: false,
                message: "Cannot apply to a shift that has already started."
            });
        }

        ApplicationDAL.countAcceptedApplications(shiftID, function(err, acceptedCount) {

            if (err) {
                return callback(err, null);
            }

            if (acceptedCount >= shift.capacity) {
                return callback(null, {
                    success: false,
                    message: "This shift is already full."
                });
            }

            ApplicationDAL.CheckApplicationExistance(volunteerID, shiftID, function(err, result) {

                if (err) {
                    return callback(err, null);
                }

                if (result.length > 0) {
                    return callback(null, {
                        success: false,
                        message: "You already applied to this shift."
                    });
                }

                ApplicationDAL.addApplication(volunteerID, shiftID, function(err, result) {

                    if (err) {
                        return callback(err, null);
                    }

                    if (result.affectedRows === 0) {
                        return callback(null, {
                            success: false,
                            message: "Application wasn't added."
                        });
                    }

                    callback(null, {
                        success: true,
                        message: "Application submitted successfully!"
                    });

                });

            });

        });

    });
}

function getApplications(shiftID, organizerID, callback) {

    if (!shiftID || !organizerID) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }

    ShiftDAL.getShiftByID(shiftID, organizerID, function(err, shift) {

        if (err) {
            return callback(err, null);
        }

        if (!shift) {
            return callback(null, {
                success: false,
                message: "Shift not found or access denied."
            });
        }

        ApplicationDAL.getApplicationsByShift(shiftID, function(err, result) {

            if (err) {
                return callback(err, null);
            }

            callback(null, {
                success: true,
                shift: shift, //shift details 
                applications: result //hayde the array of applicants 
            });

        });

    });
}

function getVolunteerApplications(volunteerID, callback){
    ApplicationDAL.getVolunteerApplications(volunteerID,function(err, result){
            if(err)
                callback(err, null);

            else
                callback(null, result);
        });
}

//this is a helper functio that will be used by decline and accept applications since they have the same validations
function validateApplication(applicationID, organizerID, callback) {

    if (!applicationID || !organizerID) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }
    ApplicationDAL.getApplicationByID(applicationID, organizerID, function(err, application) {

        if (err) {
            return callback(err, null);
        }
        if (!application) {
            return callback(null, {
                success: false,
                message: "Application not found or access denied."
            });
        }
        if (application.status !== "Pending") {
            return callback(null, {
                success: false,
                message: "Application has already been processed."
            });
        }
        callback(null, {
            success: true,
            application: application
        });

    });
}


function acceptApplication(applicationID, organizerID, callback) {

    validateApplication(applicationID, organizerID, function(err, result) {

        if (err) {
            return callback(err, null);
        }

        if (result.success === false) {
            return callback(null, result);
        }

        const application = result.application;

        if (application.shiftStatus === "Closed") {
            return callback(null, {
                success: false,
                message: "Cannot accept applications for a closed shift."
            });
        }

        if (application.opportunityStatus === "Closed") {
            return callback(null, {
                success: false,
                message: "Cannot accept applications for a closed opportunity."
            });
        }

        if (hasShiftStarted(application.shiftDate, application.startTime)) {
         return callback(null, {
             success: false,
             message: "Cannot accept applications after the shift has started."
    });
}

        ApplicationDAL.countAcceptedApplications(application.shiftID, function(err, acceptedCount) {

            if (err) {
                return callback(err, null);
            }

            if (acceptedCount >= application.capacity) {
                return callback(null, {
                    success: false,
                    message: "Shift capacity reached."
                });
            }

            ApplicationDAL.acceptApplication(applicationID, function(err, updateResult) {

                if (err) {
                    return callback(err, null);
                }

                if (updateResult.affectedRows === 0) {
                    return callback(null, {
                        success: false,
                        message: "Application could not be accepted."
                    });
                }

                // Send an email after successful acceptance

                NotificationService.notifyVolunteerAccepted(application, function(err, emailResult) {

                    if (err) {

                        console.log("Acceptance email error:", err);

                        return callback(null, {
                            success: true,
                            message: "Application accepted, but email could not be sent.",
                            shiftID: application.shiftID
                        });
                    }

                    callback(null, {
                        success: true,
                        message: "Application accepted and email sent successfully!",
                        shiftID: application.shiftID
                    });

                });

            });

        });

    });
}






function declineApplication(applicationID, organizerID, callback) {

    validateApplication(applicationID, organizerID, function(err, result) {

        if (err) {
            return callback(err, null);
        }

        if (result.success === false) {
            return callback(null, result);
        }

        const application = result.application;

        ApplicationDAL.declineApplication(applicationID, function(err, updateResult) {

            if (err) {
                return callback(err, null);
            }

            if (updateResult.affectedRows === 0) {
                return callback(null, {
                    success: false,
                    message: "Application could not be declined."
                });
            }

            callback(null, {
                success: true,
                message: "Application declined successfully!",
                shiftID: application.shiftID
            });

        });

    });
}

//helper function to check whether the shift already started 
function hasShiftStarted(shiftDate, startTime) {

    const date = new Date(shiftDate)
        .toLocaleDateString("sv-SE");

    const shiftStart = new Date(date + "T" + startTime);

    return new Date() >= shiftStart;
}


module.exports={applyToShift, getApplications,  getVolunteerApplications,validateApplication,acceptApplication, declineApplication };