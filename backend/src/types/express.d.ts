// Teaches TypeScript that our auth middleware adds `userId` to every request.
export {};

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}
