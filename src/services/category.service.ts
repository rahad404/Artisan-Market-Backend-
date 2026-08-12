import { prisma } from '../lib/prisma';

export const getAllCategories = async () => {
  return prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: { name: 'asc' },
  });
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: { id, isDeleted: false },
  });
  if (!category) throw new Error('Category not found');
  return category;
};

export const createCategory = async (data: { name: string; description?: string }) => {
  return prisma.category.create({ data });
};

export const updateCategory = async (id: string, data: { name?: string; description?: string }) => {
  await getCategoryById(id); // ensure exists
  return prisma.category.update({ where: { id }, data });
};

export const softDeleteCategory = async (id: string) => {
  await getCategoryById(id);
  return prisma.category.update({ where: { id }, data: { isDeleted: true } });
};
