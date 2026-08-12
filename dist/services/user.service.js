"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteUser = exports.updateProfile = exports.getProfile = void 0;
const prisma_1 = require("../lib/prisma");
const getProfile = async (userId) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: userId, isDeleted: false },
        select: { id: true, email: true, firstName: true, lastName: true, avatar: true, createdAt: true },
    });
    if (!user)
        throw new Error('User not found');
    return user;
};
exports.getProfile = getProfile;
const updateProfile = async (userId, data) => {
    const user = await prisma_1.prisma.user.update({
        where: { id: userId },
        data,
        select: { id: true, email: true, firstName: true, lastName: true, avatar: true },
    });
    return user;
};
exports.updateProfile = updateProfile;
const softDeleteUser = async (userId) => {
    await prisma_1.prisma.user.update({
        where: { id: userId },
        data: { isDeleted: true },
    });
    return { message: 'User soft-deleted' };
};
exports.softDeleteUser = softDeleteUser;
