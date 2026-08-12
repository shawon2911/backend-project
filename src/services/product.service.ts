import prisma from '../lib/prisma';

export interface CreateProductPayload {
  title: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
}

export interface UpdateProductPayload {
  title?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
}

export const createProduct = async (payload: CreateProductPayload) => {
  // Verify category exists
  const category = await prisma.category.findFirst({
    where: { id: payload.categoryId, isDeleted: false },
  });

  if (!category) {
    throw new Error('Invalid Category ID. Category does not exist.');
  }

  return await prisma.product.create({
    data: payload,
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

export const getAllProducts = async () => {
  return await prisma.product.findMany({
    where: { isDeleted: false },
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductById = async (id: string) => {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      reviews: {
        where: { isDeleted: false },
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });

  if (!product) {
    throw new Error('Product not found.');
  }

  return product;
};

export const updateProduct = async (id: string, payload: UpdateProductPayload) => {
  await getProductById(id); // Ensure product exists

  if (payload.categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: payload.categoryId, isDeleted: false },
    });
    if (!category) {
      throw new Error('Invalid Category ID.');
    }
  }

  return await prisma.product.update({
    where: { id },
    data: payload,
    include: {
      category: { select: { id: true, name: true } },
    },
  });
};

export const softDeleteProduct = async (id: string) => {
  await getProductById(id); // Ensure product exists

  return await prisma.product.update({
    where: { id },
    data: { isDeleted: true },
  });
};