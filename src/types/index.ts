import { User } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: User; // attach the full user object
    }
  }
}
