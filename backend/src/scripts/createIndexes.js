import "dotenv/config";
import mongoose from "mongoose";

import User from "../models/user.model.js";
import Organization from "../models/organization.model.js";
import Membership from "../models/membership.model.js";
import Ticket from "../models/ticket.model.js";
import Message from "../models/message.model.js";
import Session from "../models/session.model.js";


await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "resolveai_index_final_learning",
    autoIndex: false
});


const models = [
    User,
    Organization,
    Membership,
    Ticket,
    Message,
    Session
];


try {

    for (const Model of models) {

        await Model.createIndexes();

        const indexes = await Model.collection.indexes();

        console.log(`\n${Model.modelName} indexes:`);

        console.table(
            indexes.map((index) => ({
                name: index.name,
                keys: JSON.stringify(index.key),
                unique: index.unique ?? false,
                ttl: index.expireAfterSeconds ?? "-"
            }))
        );

    }

} finally {

    await mongoose.disconnect();

}