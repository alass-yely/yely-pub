export type ApiSuccessResponse<TData, TMeta = unknown> = {
    success: true;
    data: TData;
    meta?: TMeta;
};
