import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/AppError.js";
import { successResponse, paginatedResponse } from "../../utils/apiResponse.js";
import { 
    createOrganizationService, 
    getUserOrganizationsService, 
    getOrganizationService, 
    updateOrganizationService,
    getOrganizationMembersService,
    addMemberService,
    updateMemberRoleService,
    updateMemberStatusService,
    deactivateOrganizationService
} from "./organization.service.js";

import type { 
    CreateOrganizationInput, 
    UpdateOrganizationInput,
    ListMembersQuery,
    AddMemberInput,
    UpdateMemberRoleInput,
    UpdateMemberStatusInput
 } from "./organization.validator.js";    



export async function createOrganizationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }
        const input: CreateOrganizationInput = res.locals.validated.body;
        const organization = await createOrganizationService(userId, input );

        res.status(201).json(
            successResponse(
                "Organization created successfully",
                organization
            )
        );
    } catch (error) {
        next(error);
    }
}



export async function getUserOrganizationsController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }
        const organizations = await getUserOrganizationsService(userId);
        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            successResponse(
                "Organizations fetched successfully",
                organizations
            )
        );
    } catch (error) {
        next(error);
    }
}




export async function getOrganizationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const organizationId =
            req.tenant?.organizationId;

        if (!organizationId) {
            throw new AppError(403, "Tenant access required");
        }

        const organization =
            await getOrganizationService(organizationId);

        res.status(200).json(
            successResponse(
                "Organization fetched successfully",
                organization
            )
        );

    } catch (error) {
        next(error);
    }

}



export async function updateOrganizationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const organizationId =
            req.tenant?.organizationId;

        if (!organizationId) {
            throw new AppError(403, "Tenant access required");
        }

        const input: UpdateOrganizationInput =
            res.locals.validated.body;

        const organization =
            await updateOrganizationService(
                organizationId,
                input
            );

        res.status(200).json(
            successResponse(
                "Organization updated successfully",
                organization
            )
        );

    } catch (error) {
        next(error);
    }

}




export async function getOrganizationMembersController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {
        const organizationId = req.tenant?.organizationId;

        if (!organizationId) {
            throw new AppError(
                403,
                "Tenant access required"
            );
        }


        const query: ListMembersQuery = res.locals.validated.query;


        const { items, totalItems } =
            await getOrganizationMembersService(
                organizationId,
                query
            );
        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            paginatedResponse(
                "Members fetched successfully",
                items,
                query.page,
                query.limit,
                totalItems
            )
        );
    } catch (error) {
        next(error);
    }
}




export async function addMemberController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;

        if (!tenant) {
            throw new AppError(403, "Tenant access required");
        }

        const input: AddMemberInput =
            res.locals.validated.body;

        const member = await addMemberService(
            tenant.organizationId,
            tenant.role,
            input
        );

        res.status(201).json(
            successResponse(
                "Member added successfully",
                member
            )
        );

    } catch (error) {
        next(error);
    }

}





export async function updateMemberRoleController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;

        if (!tenant) {
            throw new AppError(403, "Tenant access required");
        }

        const membershipId: string =
            res.locals.validated.params.membershipId;

        const input: UpdateMemberRoleInput =
            res.locals.validated.body;

        const member = await updateMemberRoleService(
            tenant.organizationId,
            membershipId,
            tenant.role,
            input
        );

        res.status(200).json(
            successResponse(
                "Member role updated successfully",
                member
            )
        );

    } catch (error) {
        next(error);
    }

}


export async function updateMemberStatusController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;

        if (!tenant) {
            throw new AppError(403, "Tenant access required");
        }


        const membershipId: string =
            res.locals.validated.params.membershipId;


        const input: UpdateMemberStatusInput =
            res.locals.validated.body;


        const membership = await updateMemberStatusService(
            tenant.organizationId,
            membershipId,
            tenant.role,
            input
        );


        res.status(200).json(
            successResponse(
                "Member status updated successfully",
                membership
            )
        );
    } catch (error) {
        next(error);
    }

}




export async function deactivateOrganizationController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;

        if (!tenant) {
            throw new AppError(
                403,
                "Tenant access required"
            );
        }


        const organization =
            await deactivateOrganizationService(
                tenant.organizationId,
                tenant.role
            );

        res.status(200).json(
            successResponse(
                "Organization deactivated successfully",
                organization
            )
        )
    } catch (error) {
        next(error);
    }

}