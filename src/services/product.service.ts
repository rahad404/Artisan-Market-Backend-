import { prisma } from '../lib/prisma';
import { ProductStatus } from '../generated/prisma/enums';

export const getAllProducts = async (filters?: { categoryId?: string; status?: ProductStatus }) => {
  return prisma.product.findMany({
    where: {
      isDeleted: false,
      ...(filters?.categoryId && { categoryId: filters.categoryId }),
      ...(filters?.status && { status: filters.status }),
    },
    include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id, isDeleted: false },
    include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
  });
  if (!product) throw new Error('Product not found');
  return product;
};

export const createProduct = async (data: {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  sellerId: string;
  status?: ProductStatus;
}) => {
  return prisma.product.create({
    data,
    include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
  });
};

export const updateProduct = async (id: string, data: Partial<Omit<Parameters<typeof createProduct>[0], 'sellerId'>>) => {
  await getProductById(id);
  return prisma.product.update({
    where: { id },
    data,
    include: { seller: { select: { id: true, firstName: true, lastName: true } }, category: true },
  });
};

export const softDeleteProduct = async (id: string) => {
  await getProductById(id);
  return prisma.product.update({ where: { id }, data: { isDeleted: true } });
};
