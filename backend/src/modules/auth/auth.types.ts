import { z } from "zod";


export const accessTokenPayloadSchema = z.object({

    sub: z.string().regex(/^[a-fA-F0-9]{24}$/),
    tokenType: z.literal("access"),
    iat: z.number().int(),
    exp: z.number().int()

});


export type AccessTokenPayload = z.infer<typeof accessTokenPayloadSchema>;