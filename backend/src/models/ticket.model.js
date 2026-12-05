import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
    {
        subject: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10000
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        status: {
            type: String,
            enum: [
                "OPEN",
                "IN_PROGRESS",
                "PENDING",
                "RESOLVED",
                "CLOSED"
            ],
            default: "OPEN",
            required: true
        },

        priority: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
            default: "MEDIUM",
            required: true
        }
    },
    {
        timestamps: true
    }
);



// Virtual properties

ticketSchema.virtual("isAssigned").get(function () {

    return Boolean(this.assignedTo);

});


ticketSchema.virtual("isClosed").get(function () {

    return this.status === "CLOSED";

});


ticketSchema.index({ organizationId: 1 });


// Single-field index
ticketSchema.index({
    organizationId: 1
});


// Compound index
ticketSchema.index({
    organizationId: 1,
    status: 1,
    createdAt: -1
});


ticketSchema.index(
    {
        organizationId: 1,
        createdAt: -1
    },
    {
        name: "open_tickets_index",

        partialFilterExpression: {
            status: "OPEN"
        }
    }
);

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
