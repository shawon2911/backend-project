import prisma from '../lib/prisma';

export const createCategory = async (name: string) => {
  const existing = await prisma.category.findUnique({
    where: { name },
  });

  if (existing) {
    throw new Error('Category already exists.');
  }

  return await prisma.category.create({
    data: { name },
  });
};

export const getAllCategories = async () => {
  // Fetch non-deleted categories only (Soft Delete filter)
  return await prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: { createdAt: 'desc' },
  });
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isDeleted: false },
  });

  if (!category) {
    throw new Error('Category not found.');
  }

  return category;
};

export const updateCategory = async (id: string, name: string) => {
  await getCategoryById(id); // Ensure exists

  return await prisma.category.update({
    where: { id },
    data: { name },
  });
};

export const softDeleteCategory = async (id: string) => {
  await getCategoryById(id); // Ensure exists

  // Soft delete: toggle isDeleted flag instead of dropping SQL record
  return await prisma.category.update({
    where: { id },
    data: { isDeleted: true },
  });
};