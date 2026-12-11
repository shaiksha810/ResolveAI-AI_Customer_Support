import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { AppError } from "../../../utils/AppError.js";
import { retrieveKnowledge } from "../../knowledge/knowledge.retrieval.js";
import { getTicketsService, getTicketByIdService } from "../../tickets/ticket.service.js";
import { findActiveMembership } from "../../memberships/membership.repository.js";
import { findActiveOrganization } from "../../organizations/organization.repository.js";
import { findUserById } from "../../users/user.repository.js";


export type AgentContext = {
    organizationId: string;
    userId: string;
};



export async function verifyCustomerAccess(
    context: AgentContext
): Promise<void> {

    const [user, organization, membership] =
        await Promise.all([

            findUserById(context.userId),

            findActiveOrganization(
                context.organizationId
            ),

            findActiveMembership(
                context.userId,
                context.organizationId
            )
        ])

    if (
        !user?.isActive ||
        !organization ||
        membership?.role !== "CUSTOMER"
    ) {
        throw new AppError(
            403,
            "Customer access required"
        );
    }
}




export function createSupportTools(
    context: AgentContext
) {

    const { organizationId, userId } = context;


    // TOOL 1: Search Knowledge Base

    const searchKnowledgeTool = tool(

        async ({ question }) => {

            await verifyCustomerAccess(context);

            const chunks = await retrieveKnowledge(
                organizationId,
                question
            );

            return JSON.stringify(chunks);

        },

        {
            name: "search_knowledge",

            description:
                "Search company knowledge base for policies, refunds, FAQs and product information.",

            schema: z.object({

                question: z.string()
                    .trim()
                    .min(3)
                    .max(1000)

            })
        }

    );


    // TOOL 2: Get Customer Tickets

    const getMyTicketsTool = tool(

        async () => {

            await verifyCustomerAccess(context);

            const result = await getTicketsService(

                organizationId,

                userId,

                "CUSTOMER",

                {
                    page: 1,
                    limit: 10
                }

            );

            const tickets = result.items.map(ticket => ({

                id: ticket.id,

                subject: ticket.subject,

                status: ticket.status,

                priority: ticket.priority

            }));

            return JSON.stringify({
                tickets,
                totalItems: result.totalItems
            });

        },

        {
            name: "get_my_tickets",

            description:
                "Retrieve the authenticated customer's latest 10 support tickets.",

            schema: z.object({})

        }

    );


    // TOOL 3: Get Ticket Status

    const getTicketStatusTool = tool(

        async ({ ticketId }) => {

            await verifyCustomerAccess(context);

            const ticket = await getTicketByIdService(

                organizationId,

                userId,

                "CUSTOMER",

                ticketId

            );

            return JSON.stringify({

                id: ticket.id,

                subject: ticket.subject,

                status: ticket.status,

                priority: ticket.priority

            });

        },

        {
            name: "get_ticket_status",

            description:
                "Check the current status of a specific ticket belonging to the authenticated customer.",

            schema: z.object({

                ticketId: z.string()
                    .regex(/^[a-fA-F0-9]{24}$/)

            })
        }

    );


    // TOOL 4: Prepare Support Ticket

    const prepareSupportTicketTool = tool(

        async ({ subject, description }) => {
            await verifyCustomerAccess(context);
            return JSON.stringify({
                confirmationRequired: true,
                ticketCreated: false,
                draft: {
                    subject,
                    description,
                    priority: "MEDIUM"
                }
            });
        },

        {
            name: "prepare_support_ticket",
            description:
                "Prepare a new support ticket draft for the customer to review and confirm. Does not create a ticket.",

            schema: z.object({
                subject: z.string()
                    .trim()
                    .min(5)
                    .max(200),

                description: z.string()
                    .trim()
                    .min(10)
                    .max(10000)
            })
        }
    );


    return [
        searchKnowledgeTool,
        getMyTicketsTool,
        getTicketStatusTool,
        prepareSupportTicketTool
    ];
}