import User from "./user.model.js";

export function findByEmail(email: string) {

    return User.findOne({
        email: email.trim().toLowerCase()
    });

}