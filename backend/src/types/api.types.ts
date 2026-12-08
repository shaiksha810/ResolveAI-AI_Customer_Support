export interface SuccessResponse<T> {
    success: true;
    message: string;
    data: T;
}


export interface ErrorResponse {
    success: false;
    message: string;
}


export type ApiResponse<T> =
    SuccessResponse<T> | ErrorResponse;


export interface Pagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
}


export interface PaginatedData<T> {
    items: T[];
    pagination: Pagination;
}