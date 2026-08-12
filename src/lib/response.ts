export const successResponse = (message: string, data: any = null) => ({
  success: true,
  message,
  data,
});

export const errorResponse = (message: string, statusCode: number = 500) => ({
  success: false,
  message,
  statusCode,
});
