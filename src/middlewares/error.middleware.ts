import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../lib/response';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  return res.status(500).json(errorResponse('Internal Server Error', 500));
};
