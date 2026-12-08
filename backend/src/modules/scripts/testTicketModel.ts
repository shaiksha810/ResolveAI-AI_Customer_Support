import { Types } from "mongoose";

import Ticket from "../tickets/ticket.model.js";

import {
    canTransition
} from "../tickets/ticket.transitions.js";

const ticket = new Ticket({
    subject: "Refund not received",
    description: "Customer requested a refund",
    organizationId: new Types.ObjectId(),
    customerId: new Types.ObjectId()
});


console.log("Status:", ticket.status);

console.log("Priority:", ticket.priority);

console.log("Is assigned:", ticket.isAssigned);

console.log("Is closed:", ticket.isClosed);


// Test assignment

ticket.assignedTo = new Types.ObjectId();

console.log("After assignment:", ticket.isAssigned);


// Test allowed transition

if (canTransition(ticket.status, "IN_PROGRESS")) {

    ticket.status = "IN_PROGRESS";

}

console.log("Updated status:", ticket.status);


// Test invalid transition

console.log(
    "Can close directly:",
    canTransition(ticket.status, "CLOSED")
);


// Validate schema

console.log(
    "Schema valid:",
    ticket.validateSync() === undefined
);