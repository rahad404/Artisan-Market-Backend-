import { hashPassword, comparePassword } from '../lib/bcrypt';
import { signToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';

export const registerUser = async (data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error('Email already registered');

  const hashed = await hashPassword(data.password);
  const user = await prisma.user.create({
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

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email, isDeleted: false } });
  if (!user) throw new Error('Invalid email or password');

  const valid = await comparePassword(password, user.password);
  if (!valid) throw new Error('Invalid email or password');

  const token = signToken({ id: user.id, email: user.email });
  const { password: _, ...userWithoutPassword } = user;
  return { token, user: userWithoutPassword };
};
