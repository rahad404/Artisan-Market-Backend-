import { prisma } from '../lib/prisma';

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId, isDeleted: false },
    select: { id: true, email: true, firstName: true, lastName: true, avatar: true, createdAt: true },
  });
  if (!user) throw new Error('User not found');
  return user;
};

export const updateProfile = async (userId: string, data: { firstName?: string; lastName?: string; avatar?: string }) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, firstName: true, lastName: true, avatar: true },
  });
  return user;
};

export const softDeleteUser = async (userId: string) => {
  await prisma.user.update({
    where: { id: userId },
    data: { isDeleted: true },
  });
  return { message: 'User soft-deleted' };
};
