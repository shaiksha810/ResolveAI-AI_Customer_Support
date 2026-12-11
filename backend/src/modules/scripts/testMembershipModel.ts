import mongoose, { Types } from "mongoose";

import { config } from "../../config/app.config.js";

import User from "../users/user.model.js";

import Organization from "../organizations/organization.model.js";

import Membership from "../memberships/membership.model.js";


async function testMembershipModel(): Promise<void> {

    await mongoose.connect(config.mongodbUri, {
        dbName: "resolveai_membership_ts_learning"
    });


    const userId = new Types.ObjectId();

    const shopkartId = new Types.ObjectId();

    const foodkartId = new Types.ObjectId();

    const suffix = userId.toString();


    try {

        await User.createIndexes();
        await Organization.createIndexes();
        await Membership.createIndexes();


        // 1. Create user

        await User.create({
            _id: userId,
            name: "Rahul",
            email: `rahul-${suffix}@example.com`,
            password: "MySecurePassword123"
        });


        // 2. Create organizations

        await Organization.create({
            _id: shopkartId,
            name: "ShopKart",
            slug: `shopkart-${suffix}`
        });

        await Organization.create({
            _id: foodkartId,
            name: "FoodKart",
            slug: `foodkart-${suffix}`
        });


        // 3. Create memberships

        const membership1 = await Membership.create({
            userId,
            organizationId: shopkartId,
            role: "OWNER"
        });

        const membership2 = await Membership.create({
            userId,
            organizationId: foodkartId,
            role: "SUPPORT_AGENT"
        });


        console.log("ShopKart role:", membership1.role);

        console.log("FoodKart role:", membership2.role);

        console.log("Default status:", membership1.status);


        // 4. Test duplicate membership

        try {

            await Membership.create({
                userId,
                organizationId: shopkartId,
                role: "ADMIN"
            });

            throw new Error("Duplicate membership was allowed");

        } catch (error) {

            if (
                error instanceof mongoose.mongo.MongoServerError
                && error.code === 11000
            ) {

                console.log("Duplicate membership rejected");

            } else {

                throw error;

            }
        }


        // 5. Retrieve active memberships

        const memberships = await Membership.find({
            userId,
            status: "ACTIVE"
        }).lean();


        console.table(
            memberships.map(membership => ({
                organizationId: membership.organizationId.toString(),
                role: membership.role,
                status: membership.status
            }))
        );


    } finally {

        try {

            await Membership.deleteMany({ userId });

            await Organization.deleteMany({
                _id: {
                    $in: [shopkartId, foodkartId]
                }
            });

            await User.deleteOne({ _id: userId });

        } finally {

            await mongoose.disconnect();

        }
    }
}


testMembershipModel().catch((error: unknown) => {

    console.error(
        "Membership test failed:",
        error instanceof Error ? error.name : "UnknownError"
    );

    process.exitCode = 1;

});