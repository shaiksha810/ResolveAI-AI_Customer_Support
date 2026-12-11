import Message from "./message.model.js";
import type { Types } from "mongoose";
import type { ListMessagesQuery } from "./message.validator.js";


type CreateMessageData = {
    organizationId: string;
    ticketId: string;
    senderId: string;
    content: string;
};


type PopulatedSender = {
    _id: Types.ObjectId;
    name: string;
    avatar?: string | null;
};

type CreatedMessage = {
    _id: Types.ObjectId;
    ticketId: Types.ObjectId;
    content: string;
    senderId: PopulatedSender | null;
    createdAt: Date;
};

export async function createMessage(
    input: CreateMessageData,
    isInternalNote: boolean = false
): Promise<CreatedMessage> {

    const message = await Message.create({
        ...input,
        isInternalNote
    });

    const populated = await message.populate<{
        senderId: PopulatedSender | null
    }>({
        path: "senderId",
        select: "name avatar"
    });

    return {
        _id: populated._id,
        ticketId: populated.ticketId,
        content: populated.content,
        senderId: populated.senderId,
        createdAt: populated.createdAt
    };

}



export async function findMessages(
    organizationId: string,
    ticketId: string,
    query: ListMessagesQuery,
    isInternalNote: boolean = false
) {

    const { page, limit } = query;

    const filter = {
        organizationId,
        ticketId,
        isInternalNote
    };

    const skip = (page - 1) * limit;

    const [messages, totalItems] = await Promise.all([

        Message.find(filter)
            .sort({ createdAt: 1, _id: 1 })
            .skip(skip)
            .limit(limit)
            .populate<{
                senderId: PopulatedSender | null
            }>({
                path: "senderId",
                select: "name avatar"
            })
            .lean(),

        Message.countDocuments(filter)

    ]);

    return {
        messages,
        totalItems
    };

}





export async function findRecentMessages(
    organizationId: string,
    ticketId: string
) {

    const messages = await Message.find({

        organizationId,

        ticketId,

        isInternalNote: false

    })
        .select("senderId content createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .limit(10)
        .lean();


    return messages.reverse();

}