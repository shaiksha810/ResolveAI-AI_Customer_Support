import mongoose from "mongoose";
import { config } from "../../config/app.config.js";
import Organization from "../organizations/organization.model.js";


async function testOrganizationModel(): Promise<void> {

    await mongoose.connect(config.mongodbUri, {
        dbName: "resolveai_organization_ts_learning"
    });

    const slug = `shopkart-${new mongoose.Types.ObjectId()}`;

    try {

        await Organization.createIndexes();

        // 1. Create organization
        const organization = await Organization.create({
            name: "ShopKart",
            slug
        });

        console.log("Organization:", organization.name);
        console.log("Default settings:");
        console.log(organization.settings);


        // 2. Update organization settings
        organization.settings.autoAssignment = true;
        organization.settings.firstResponseMinutes = 30;
        await organization.save();


        // 3. Retrieve updated organization
        const updatedOrganization = await Organization.findById(organization._id);
        console.log("Updated settings:");
        console.log(updatedOrganization?.settings);

    } finally {

        try {
            await Organization.deleteOne({ slug });
        } finally {
            await mongoose.disconnect();
        }
    }
}


testOrganizationModel().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});