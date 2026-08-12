"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = exports.registerUser = void 0;
const bcrypt_1 = require("../lib/bcrypt");
const jwt_1 = require("../lib/jwt");
const prisma_1 = require("../lib/prisma");
const registerUser = async (data) => {
    const existing = await prisma_1.prisma.user.findUnique({ where: { email: data.email } });
    if (existing)
        throw new Error('Email already registered');
    const hashed = await (0, bcrypt_1.hashPassword)(data.password);
    const user = await prisma_1.prisma.user.create({
        data: {
            email: data.email,
            password: hashed,
            firstName: data.firstName,
            lastName: data.lastName,
        },
        select: { id: true, email: true, firstName: true, lastName: true, avatar: true },
    });
    return user;
};
exports.registerUser = registerUser;
const loginUser = async (email, password) => {
    const user = await prisma_1.prisma.user.findUnique({ where: { email, isDeleted: false } });
    if (!user)
        throw new Error('Invalid email or password');
    const valid = await (0, bcrypt_1.comparePassword)(password, user.password);
    if (!valid)
        throw new Error('Invalid email or password');
    const token = (0, jwt_1.signToken)({ id: user.id, email: user.email });
    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
};
exports.loginUser = loginUser;
