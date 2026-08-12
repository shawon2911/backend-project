import prisma from '../lib/prisma';
import { hashPassword, comparePassword, generateToken } from '../lib/auth';

export const registerUser = async (payload: { name: string; email: string; password: string }) => {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new Error('User with this email already exists.');
  }

  // Hash password
  const hashedPassword = await hashPassword(payload.password);

  // Create user in PostgreSQL via Prisma
  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
};

export const loginUser = async (payload: { email: string; password: string }) => {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!user || user.isDeleted) {
    throw new Error('Invalid email or password.');
  }

  // Verify password
  const isPasswordValid = await comparePassword(payload.password, user.password);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password.');
  }

  // Generate JWT token
  const token = generateToken({ userId: user.id, role: user.role });

  return {
    accessToken: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};