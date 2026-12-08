import { z } from "zod";
import { MEMBERSHIP_ROLES, MEMBERSHIP_STATUSES } from "../memberships/membership.types.js";

export const createOrganizationSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(2)
            .max(100),

        slug: z.string()
            .trim()
            .toLowerCase()
            .min(3)
            .max(60)
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

        description: z.string()
            .trim()
            .max(500)
            .optional()

    }).strict()

});


export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>["body"];


export const updateOrganizationSchema = z.object({

    body: z.object({

        name: z.string()
            .trim()
            .min(2)
            .max(100)
            .optional(),

        description: z.string()
            .trim()
            .max(500)
            .optional()

    }).strict()
      .refine(
          (data) => Object.keys(data).length > 0,
          {
              message: "At least one field is required"
          }
      )

});


export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>["body"];




export const listMembersSchema = z.object({

    query: z.object({

        page: z.coerce.number()
            .int()
            .min(1)
            .max(10000)
            .default(1),

        limit: z.coerce.number()
            .int()
            .min(1)
            .max(100)
            .default(10),

        role: z.enum(MEMBERSHIP_ROLES)
            .optional(),

        status: z.enum(MEMBERSHIP_STATUSES)
            .optional(),

        search: z.string()
            .trim()
            .min(1)
            .max(100)
            .optional()

    }).strict()

});


export type ListMembersQuery = z.infer<typeof listMembersSchema>["query"];


const ASSIGNABLE_ROLES = [
    "ADMIN",
    "SUPPORT_AGENT",
    "CUSTOMER"
] as const;


export const addMemberSchema = z.object({
    body: z.object({
        email: z.string()
            .trim()
            .toLowerCase()
            .email()
            .max(254),
        role: z.enum(ASSIGNABLE_ROLES)
    }).strict()

});


export const updateMemberRoleSchema = z.object({
    params: z.object({
        membershipId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)
    }),
    body: z.object({
        role: z.enum(ASSIGNABLE_ROLES)
    }).strict()

});

export type AddMemberInput = z.infer<typeof addMemberSchema>["body"]
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>["body"];




export const updateMemberStatusSchema = z.object({
    params: z.object({
        membershipId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)
    }),

    body: z.object({
        status: z.enum(MEMBERSHIP_STATUSES)
    }).strict()

})
export type UpdateMemberStatusInput = z.infer<typeof updateMemberStatusSchema>["body"];