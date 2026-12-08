import Session from "./session.model.js";
import type { SessionData } from "./session.model.js";


type CreateSessionInput = Pick<SessionData,"userId" | "tokenHash" | "expiresAt">;

export async function createSession(input: CreateSessionInput) {
    return await Session.create({
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt
    });
}



export function findActiveSession(tokenHash: string) {

    return Session.findOne({
        tokenHash,
        expiresAt: {
            $gt: new Date()
        }
    });
}


export function rotateSessionToken(oldTokenHash: string,newTokenHash: string) {

    return Session.findOneAndUpdate(

        {
            tokenHash: oldTokenHash,
            expiresAt: {
                $gt: new Date()
            }
        },

        {
            $set: {
                tokenHash: newTokenHash
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }

    );

}



export function deleteSession(tokenHash: string) {
    return Session.deleteOne({ tokenHash });
}


export function deleteAllUserSessions(userId: string) {
    return Session.deleteMany({ userId });
}