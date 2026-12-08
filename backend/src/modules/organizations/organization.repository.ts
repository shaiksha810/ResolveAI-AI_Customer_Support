import Organization from "./organization.model.js";
import type { ClientSession } from "mongoose";
import type { CreateOrganizationInput } from "./organization.validator.js";
import type { UpdateOrganizationInput } from "./organization.validator.js";


export function findActiveOrganization(organizationId: string) {
    return Organization.findOne({
        _id: organizationId,
        isActive: true
    });
}

export function findOrganizationBySlug(slug: string) {
    return Organization.findOne({ slug });
}

export async function createOrganization(input: CreateOrganizationInput, session: ClientSession) {
    const organization = new Organization({
        name: input.name,
        slug: input.slug,
        description: input.description
    });
    return await organization.save({ session });
}


export function updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput
) {
    return Organization.findOneAndUpdate(
        {
            _id: organizationId,
            isActive: true
        },
        {
            $set: input
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );
}



export function deactivateOrganization(
    organizationId: string
) {

    return Organization.findOneAndUpdate(
        {
            _id: organizationId,
            isActive: true
        },

        {
            $set: {
                isActive: false
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }
    );

}