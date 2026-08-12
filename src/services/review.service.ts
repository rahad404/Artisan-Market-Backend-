import { prisma } from '../lib/prisma';

export const getReviewsForProduct = async (productId: string) => {
  return prisma.review.findMany({
    where: { productId, isDeleted: false },
    include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const createReview = async (data: {
  rating: number;
  comment?: string;
  productId: string;
  userId: string;
}) => {
  // check product exists
  const product = await prisma.product.findUnique({ where: { id: data.productId, isDeleted: false } });
  if (!product) throw new Error('Product not found');

  return prisma.review.create({
    data,
    include: { user: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
  });
};

export const softDeleteReview = async (id: string, userId: string) => {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.isDeleted) throw new Error('Review not found');
  if (review.userId !== userId) throw new Error('You can only delete your own review');
  return prisma.review.update({ where: { id }, data: { isDeleted: true } });
};
