import { prisma } from '../lib/prisma';
import { OrderStatus } from '../generated/prisma/enums';

export const createOrder = async (data: {
  userId: string;
  shippingAddress: string;
  items: { productId: string; quantity: number }[];
}) => {
  let total = 0;
  const orderItems: { productId: string; quantity: number; price: number }[] = [];

  for (const item of data.items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId, isDeleted: false },
    });
    if (!product) throw new Error(`Product ${item.productId} not found`);
    if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
    total += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      quantity: item.quantity,
      price: product.price,
    });
  }

  // Create order and order items in a transaction
  const order = await prisma.$transaction(async (tx) => {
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

export const getOrdersForUser = async (userId: string) => {
  return prisma.order.findMany({
    where: { userId, isDeleted: false },
    include: { items: { include: { product: { select: { id: true, name: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const getOrderById = async (id: string, userId: string) => {
  const order = await prisma.order.findUnique({
    where: { id, isDeleted: false },
    include: { items: { include: { product: { select: { id: true, name: true } } } } },
  });
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('You can only view your own orders');
  return order;
};

export const updateOrderStatus = async (id: string, status: OrderStatus, userId: string) => {
  const order = await prisma.order.findUnique({ where: { id, isDeleted: false } });
  if (!order) throw new Error('Order not found');
  // optional: check if user is admin/seller; for simplicity, allow any logged-in user (or add role check)
  return prisma.order.update({ where: { id }, data: { status } });
};

export const softDeleteOrder = async (id: string, userId: string) => {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.isDeleted) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('Cannot delete another user’s order');
  return prisma.order.update({ where: { id }, data: { isDeleted: true } });
};
