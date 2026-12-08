import User from "./user.model.js";
import type { UserData } from "./user.model.js";
import type { Types } from "mongoose";


type CreateUserInput = Pick<UserData, "name" | "email" | "password">;

export function findByEmail(email: string) {
    return User.findOne({ email: email.trim().toLowerCase() });
}


export async function createUser(input: CreateUserInput) {
    return await User.create({
        name: input.name,
        email: input.email,
        password: input.password
    });
}


export function findByEmailWithPassword(email: string) {
    return User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");
}

export function findUserById(userId: string | Types.ObjectId) {
    return User.findById(userId);
}



export async function findMatchingUserIds(
    userIds: Types.ObjectId[],
    search: string
) {

    const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

    const pattern = new RegExp(escapedSearch, "i");

    const users = await User.find({

        _id: {
            $in: userIds
        },

        $or: [
            { name: pattern },
            { email: pattern }
        ]

    })
    .select("_id")
    .lean();

    return users.map((user) => user._id);

}