"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteProduct = exports.updateProduct = exports.createProduct = exports.getProductById = exports.getAllProducts = void 0;
const prisma_1 = require("../lib/prisma");
const getAllProducts = async (filters) => {
    return prisma_1.prisma.product.findMany({
        where: {
            isDeleted: false,
            ...(filters?.categoryId && { categoryId: filters.categoryId }),
            ...(filters?.status && { status: filters.status }),
        },
        include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getAllProducts = getAllProducts;
const getProductById = async (id) => {
    const product = await prisma_1.prisma.product.findUnique({
        where: { id, isDeleted: false },
        include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
    });
    if (!product)
        throw new Error('Product not found');
    return product;
};
exports.getProductById = getProductById;
const createProduct = async (data) => {
    return prisma_1.prisma.product.create({
        data,
        include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
    });
};
exports.createProduct = createProduct;
const updateProduct = async (id, data) => {
    await (0, exports.getProductById)(id);
    return prisma_1.prisma.product.update({
        where: { id },
        data,
        include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
    });
};
exports.updateProduct = updateProduct;
const softDeleteProduct = async (id) => {
    await (0, exports.getProductById)(id);
    return prisma_1.prisma.product.update({ where: { id }, data: { isDeleted: true } });
};
exports.softDeleteProduct = softDeleteProduct;
