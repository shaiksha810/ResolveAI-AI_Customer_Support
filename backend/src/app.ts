import express from "express";
import ticketRouter from "./modules/tickets/ticket.routes.js";
import { requestLogger } from "./middlewares/requestlogger.js";


const app = express();


app.disable("x-powered-by");
app.use(express.json());
app.use(requestLogger);


app.get("/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "ResolveAI API is running"
    });

});


app.use("/api/tickets", ticketRouter);


export default app;