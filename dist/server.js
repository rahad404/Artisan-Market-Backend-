"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const prisma_1 = require("./lib/prisma");
const PORT = process.env.PORT || 5000;
async function startServer() {
    try {
        await prisma_1.prisma.$connect();
        console.log('Connected to PostgreSQL via Prisma');
        app_1.default.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`API base: http://localhost:${PORT}/api`);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
