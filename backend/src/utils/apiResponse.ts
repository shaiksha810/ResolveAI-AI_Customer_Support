import type { SuccessResponse, ErrorResponse, PaginatedData } from "../types/api.types.js";


export function successResponse<T>(message: string, data: T): SuccessResponse<T> {

    return {
        success: true,
        message,
        data
    };

}


export function errorResponse(message: string): ErrorResponse {

    return {
        success: false,
        message
    };

}


export function paginatedResponse<T>(message: string,items: T[],page: number,limit: number,totalItems: number): SuccessResponse<PaginatedData<T>> {

    const totalPages = Math.ceil(totalItems / limit);

    return successResponse(message, {

        items,

        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages
        }

    });

}