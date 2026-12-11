import type {
    Request,
    Response,
    NextFunction
} from "express";
import { AppError } from "../../../utils/AppError.js";
import { successResponse } from "../../../utils/apiResponse.js";
import { runSupportAgent } from "./support.agent.js";


export async function chatWithSupportAgentController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user?.id;
        const tenant = req.tenant;

        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }

        if (!tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { message } = res.locals.validated.body;
        const result = await runSupportAgent(
            {
                organizationId: tenant.organizationId,
                userId
            },
            message
        );
        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            successResponse(
                "Agent response generated successfully",
                result
            )
        );
    } catch (error) {
        next(error);
    }
}