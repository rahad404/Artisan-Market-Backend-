import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';
import { errorResponse } from '../lib/response';

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(errorResponse('Unauthorized: No token provided', 401));
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded || !decoded.id) {
      return res.status(401).json(errorResponse('Unauthorized: Invalid token', 401));
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id, isDeleted: false },
    });

    if (!user) {
      return res.status(401).json(errorResponse('Unauthorized: User not found or deleted', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json(errorResponse('Unauthorized: Token verification failed', 401));
  }
};
