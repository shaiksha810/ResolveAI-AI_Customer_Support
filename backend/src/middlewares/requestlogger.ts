import { pinoHttp } from "pino-http";
import { randomUUID } from "node:crypto";

import { logger } from "../config/logger.config.js";


export const requestLogger = pinoHttp({

    logger,

    genReqId: () => randomUUID(),

    serializers: {

        req(req) {
            return {
                id: req.id,
                method: req.method,
                url: req.url?.split("?")[0]
            };
        },

        res(res) {
            return {
                statusCode: res.statusCode
            };
        },

        err(error) {
            return {
                type: error.type
            };
        }

    },

    customLogLevel(req, res, error) {

        if (error || res.statusCode >= 500) {
            return "error";
        }

        if (res.statusCode >= 400) {
            return "warn";
        }

        return "info";
    }

});