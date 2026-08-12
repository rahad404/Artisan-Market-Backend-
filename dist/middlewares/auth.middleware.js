"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jwt_1 = require("../lib/jwt");
const prisma_1 = require("../lib/prisma");
const response_1 = require("../lib/response");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json((0, response_1.errorResponse)('Unauthorized: No token provided', 401));
        }
        const token = authHeader.split(' ')[1];
        const decoded = (0, jwt_1.verifyToken)(token);
        if (!decoded || !decoded.id) {
            return res.status(401).json((0, response_1.errorResponse)('Unauthorized: Invalid token', 401));
        }
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: decoded.id, isDeleted: false },
        });
        if (!user) {
            return res.status(401).json((0, response_1.errorResponse)('Unauthorized: User not found or deleted', 401));
        }
        req.user = user;
        next();
    }
    catch (error) {
        return res.status(401).json((0, response_1.errorResponse)('Unauthorized: Token verification failed', 401));
    }
};
exports.authenticate = authenticate;
