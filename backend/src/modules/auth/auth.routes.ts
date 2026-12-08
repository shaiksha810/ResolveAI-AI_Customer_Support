import { Router } from "express";
import { 
    registerController, 
    loginController, 
    refreshController, 
    logoutController, 
    logoutAllController,
    getMeController 
} from "./auth.controller.js";
import { registerSchema, loginSchema } from "./auth.validator.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { requireAuth } from "../../middlewares/auth.middleware.js"
import { successResponse } from "../../utils/apiResponse.js";




const router = Router();

router.post("/register", validate(registerSchema), registerController);
router.post("/login", validate(loginSchema), loginController );
router.post("/refresh", refreshController);
router.post("/logout", logoutController);
router.post("/logout-all", requireAuth, logoutAllController);
router.get("/me", requireAuth, getMeController);

export default router;