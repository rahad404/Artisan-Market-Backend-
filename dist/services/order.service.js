"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteOrder = exports.updateOrderStatus = exports.getOrderById = exports.getOrdersForUser = exports.createOrder = void 0;
const prisma_1 = require("../lib/prisma");
const createOrder = async (data) => {
    let total = 0;
    const orderItems = [];
    for (const item of data.items) {
        const product = await prisma_1.prisma.product.findUnique({
            where: { id: item.productId, isDeleted: false },
        });
        if (!product)
            throw new Error(`Product ${item.productId} not found`);
        if (product.stock < item.quantity)
            throw new Error(`Insufficient stock for ${product.name}`);
        total += product.price * item.quantity;
        orderItems.push({
            productId: product.id,
            quantity: item.quantity,
            price: product.price,
        });
    }
    // Create order and order items in a transaction
    const order = await prisma_1.prisma.$transaction(async (tx) => {
        // deduct stock
        for (const item of data.items) {
            await tx.product.update({
                where: { id: item.productId },
                data: { stock: { decrement: item.quantity } },
            });
        }
        return tx.order.create({
            data: {
                userId: data.userId,
                total,
                shippingAddress: data.shippingAddress,
                items: { create: orderItems },
            },
            include: {
                items: { include: { product: { select: { id: true, name: true } } } },
            },
        });
    });
    return order;
};
exports.createOrder = createOrder;
const getOrdersForUser = async (userId) => {
    return prisma_1.prisma.order.findMany({
        where: { userId, isDeleted: false },
        include: { items: { include: { product: { select: { id: true, name: true } } } } },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getOrdersForUser = getOrdersForUser;
const getOrderById = async (id, userId) => {
    const order = await prisma_1.prisma.order.findUnique({
        where: { id, isDeleted: false },
        include: { items: { include: { product: { select: { id: true, name: true } } } } },
    });
    if (!order)
        throw new Error('Order not found');
    if (order.userId !== userId)
        throw new Error('You can only view your own orders');
    return order;
};
exports.getOrderById = getOrderById;
const updateOrderStatus = async (id, status, userId) => {
    const order = await prisma_1.prisma.order.findUnique({ where: { id, isDeleted: false } });
    if (!order)
        throw new Error('Order not found');
    // optional: check if user is admin/seller; for simplicity, allow any logged-in user (or add role check)
    return prisma_1.prisma.order.update({ where: { id }, data: { status } });
};
exports.updateOrderStatus = updateOrderStatus;
const softDeleteOrder = async (id, userId) => {
    const order = await prisma_1.prisma.order.findUnique({ where: { id } });
    if (!order || order.isDeleted)
        throw new Error('Order not found');
    if (order.userId !== userId)
        throw new Error('Cannot delete another user’s order');
    return prisma_1.prisma.order.update({ where: { id }, data: { isDeleted: true } });
};
exports.softDeleteOrder = softDeleteOrder;
