import type { RequestHandler } from "express";
import type { MembershipRole } from "../modules/memberships/membership.types.js";
import { AppError } from "../utils/AppError.js";


export function requireRole( ...allowedRoles: MembershipRole[] ): RequestHandler {

    return (req, res, next) => {
        const tenant = req.tenant;
        if (!tenant) {
            next(new AppError(403, "Tenant access required"));
            return;
        }
        if (!allowedRoles.includes(tenant.role)) {
            next(new AppError(403, "Insufficient permissions"));
            return;
        }
        next();
    };
}