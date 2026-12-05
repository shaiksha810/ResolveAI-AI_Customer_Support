import { Router } from "express";
import { getTicketsController } from "./ticket.controller.js";


const router = Router();

router.get("/", getTicketsController);


export default router;