import Notification from "./notification.model.js";

import type { Types } from "mongoose";

import type {
    NotificationType
} from "./notification.model.js";


type CreateNotificationInput = {
    organizationId: string;
    recipientId: string;
    ticketId: string;
    type: NotificationType;
};


export type NotificationScope = {
    organizationId: string;
    recipientId: string;
    ticketId: {
        $in: Types.ObjectId[];
    };
};


export async function createNotification(
    input: CreateNotificationInput
): Promise<void> {

    await Notification.create(input);

}


export async function findNotifications(
    scope: NotificationScope,
    page: number,
    limit: number
) {

    const skip = (page - 1) * limit;

    const [notifications, totalItems, unreadCount] =
        await Promise.all([

            Notification.find(scope)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Notification.countDocuments(scope),

            Notification.countDocuments({
                ...scope,
                isRead: false
            })

        ]);

    return {
        notifications,
        totalItems,
        unreadCount
    };

}


export async function markNotificationRead(
    scope: NotificationScope,
    notificationId: string
): Promise<boolean> {

    const result = await Notification.updateOne(
        {
            ...scope,
            _id: notificationId
        },
        {
            $set: {
                isRead: true
            }
        }
    );

    return result.matchedCount === 1;

}