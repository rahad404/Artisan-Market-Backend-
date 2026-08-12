"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteReview = exports.createReview = exports.getReviewsForProduct = void 0;
const prisma_1 = require("../lib/prisma");
const getReviewsForProduct = async (productId) => {
    return prisma_1.prisma.review.findMany({
        where: { productId, isDeleted: false },
        include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
    });
};
exports.getReviewsForProduct = getReviewsForProduct;
const createReview = async (data) => {
    // check product exists
    const product = await prisma_1.prisma.product.findUnique({ where: { id: data.productId, isDeleted: false } });
    if (!product)
        throw new Error('Product not found');
    return prisma_1.prisma.review.create({
        data,
        include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
    });
};
exports.createReview = createReview;
const softDeleteReview = async (id, userId) => {
    const review = await prisma_1.prisma.review.findUnique({ where: { id } });
    if (!review || review.isDeleted)
        throw new Error('Review not found');
    if (review.userId !== userId)
        throw new Error('You can only delete your own review');
    return prisma_1.prisma.review.update({ where: { id }, data: { isDeleted: true } });
};
exports.softDeleteReview = softDeleteReview;
