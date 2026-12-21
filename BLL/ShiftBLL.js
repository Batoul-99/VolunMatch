
const ShiftDAL = require("../DAL/ShiftDAL");
const OpportunityDAL = require("../DAL/OpportunityDAL");
const ApplicationDAL = require("../DAL/ApplicationDAL");

function createShift(opportunityID, organizerID, shiftDate, startTime, endTime, capacity, callback) {

    // Validate required fields
    if (!opportunityID || !organizerID || !shiftDate || !startTime || !endTime || !capacity) {
        return callback(null, {
            success: false,
            message: "All fields are required."
        });
    }

    // Validate shift time
    if (endTime <= startTime) {
        return callback(null, {
            success: false,
            message: "End time must be after start time."
        });
    }

    if (isShiftInPast(shiftDate, startTime)) {
    return callback(null, {
        success: false,
        message: "Cannot create a shift in the past."
    });
}

    // Validate capacity
    if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
        return callback(null, {
            success: false,
            message: "Capacity must be a positive whole number."
        });
    }

    // Check opportunity existence and ownership
    OpportunityDAL.getOpportunityByID(opportunityID, organizerID, function(err, opportunity) {

        if (err) {
            return callback(err, null);
        }

        if (!opportunity) {
            return callback(null, {
                success: false,
                message: "Opportunity not found or access denied."   // we should check if the oportunity exists before we add the shift
            });
        }

        // Check opportunity status
        if (opportunity.status === "Closed") {
            return callback(null, {
                success: false,
                message: "Cannot create a shift for a closed opportunity."
            });
        }

        // Insert the shift
        ShiftDAL.addShift(opportunityID, shiftDate, startTime, endTime, capacity, function(err, result) {

            if (err) {
                return callback(err, null);
            }

            if (result.affectedRows === 0) {
                return callback(null, {
                    success: false,
                    message: "Shift could not be created."
                });
            }

            callback(null, {
                success: true,
                message: "Shift created successfully!",
                shiftID: result.insertId
            });

        });

    });
}





function getShifts(opportunityID, organizerID, callback) {

    OpportunityDAL.getOpportunityByID(opportunityID, organizerID, function(err, opportunity) {

        if (err) {
            return callback(err, null);
        }

        if (!opportunity) {  //we need to ensure that the organizer owns the opportunity.
            return callback(null, {
                success: false,
                message: "Opportunity not found or access denied."
            });
        }

        ShiftDAL.getShiftsByOpportunity(opportunityID, function(err, result) {

            if (err) {
                return callback(err, null);
            }

            callback(null, {
                success: true,
                opportunity: opportunity, //we want to display the opportunity's title on the EJS page.
                shifts: result //we want to loop through all its shifts.
            });

        });

    });
}



function getShiftForEdit(shiftID, organizerID, callback) {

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

        if (shift.status === "Closed") {
            return callback(null, {
                success: false,
                message: "Cannot edit a closed shift."
            });
        }

        callback(null, {
            success: true,
            shift: shift
        });

    });
}

function editShift(shiftID, organizerID, shiftDate, startTime, endTime, capacity, callback) {

    if (!shiftID || !organizerID || !shiftDate || !startTime || !endTime || !capacity) {
        return callback(null, {
            success: false,
            message: "All fields are required."
        });
    }

    if (endTime <= startTime) {
        return callback(null, {
            success: false,
            message: "End time must be after start time."
        });
    }

    if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
        return callback(null, {
            success: false,
            message: "Capacity must be a positive integer."
        });
    }

    if (isShiftInPast(shiftDate, startTime)) {
        return callback(null, {
            success: false,
            message: "Cannot reschedule a shift into the past."
    });
}


    getShiftForEdit(shiftID, organizerID, function(err, result) {

        if (err) {
            return callback(err, null);
        }

        if (result.success === false) {
            return callback(null, result);
        }

        const opportunityID = result.shift.opportunityID;

        ApplicationDAL.countAcceptedApplications(shiftID, function(err, acceptedCount) {

            if (err) {
                return callback(err, null);
            }

            if (Number(capacity) < acceptedCount) {
                return callback(null, {
                    success: false,
                    message: "Capacity cannot be less than the number of accepted volunteers."
                });
            }

            ShiftDAL.updateShift(shiftID, shiftDate, startTime, endTime, capacity, function(err, result) {

                if (err) {
                    return callback(err, null);
                }

                if (result.affectedRows === 0) {
                    return callback(null, {
                        success: false,
                        message: "Shift could not be updated."
                    });
                }

                callback(null, {
                    success: true,
                    message: "Shift updated successfully!",
                    opportunityID: opportunityID
                });

            });

        });

    });
}


function closeShift(shiftID, organizerID, callback) {

    if (!shiftID || !organizerID) {
        return callback(null, {
            success: false,
            message: "Missing required information."
        });
    }

    getShiftForEdit(shiftID, organizerID, function(err, result) {

        if (err) {
            return callback(err, null);
        }

        if (result.success === false) {
            return callback(null, result);
        }

        ShiftDAL.closeShift(shiftID, function(err, closeResult) {

            if (err) {
                return callback(err, null);
            }

            if (closeResult.affectedRows === 0) {
                return callback(null, {
                    success: false,
                    message: "Shift could not be closed."
                });
            }

            callback(null, {
                success: true,
                message: "Shift closed successfully!",
                opportunityID: result.shift.opportunityID //will also return the opportunity id to redirect us to the view shifts page 
            });

        });

    });
}

function isShiftInPast(shiftDate, startTime) {

    const shiftStart = new Date(shiftDate + "T" + startTime);

    return shiftStart < new Date();
}


module.exports = { createShift , getShifts, getShiftForEdit, editShift, closeShift};
