import { emitTicketEvent } from "./ticket.events.js";

import type { MessageCreatedEvent }
    from "../types/socket.types.js";


export async function emitMessageCreated(
    data: MessageCreatedEvent
): Promise<void> {

    await emitTicketEvent({
        name: "message:created",
        data
    });

}