// One shared database client for the whole backend.
// Creating a new PrismaClient per request would open too many connections.
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
