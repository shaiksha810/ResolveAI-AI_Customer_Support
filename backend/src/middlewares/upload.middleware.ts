import multer from "multer";

import { AppError } from "../utils/AppError.js";


export const uploadPDF = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 1,
        fieldSize: 1024
    },

    fileFilter: (_req, file, callback) => {

        if (file.mimetype !== "application/pdf") {

            return callback(
                new AppError(400, "Only PDF files are allowed")
            );

        }

        callback(null, true);

    }

});