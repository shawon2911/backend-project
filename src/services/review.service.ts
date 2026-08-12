import prisma from '../lib/prisma';

export interface CreateReviewPayload {
  rating: number;
  comment: string;
  productId: string;
  userId: string;
}

export const createReview = async (payload: CreateReviewPayload) => {
  // Check if product exists
  const product = await prisma.product.findFirst({
    where: { id: payload.productId, isDeleted: false },
  });

  if (!product) {
    throw new Error('Product not found.');
  }

  return await prisma.review.create({
    data: {
      rating: payload.rating,
      comment: payload.comment,
      productId: payload.productId,
      userId: payload.userId,
    },
    include: {
      user: { select: { id: true, name: true } },
      product: { select: { id: true, title: true } },
    },
  });
};

export const getAllReviews = async () => {
  return await prisma.review.findMany({
    where: { isDeleted: false },
    include: {
      user: { select: { id: true, name: true } },
      product: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getReviewById = async (id: string) => {
  const review = await prisma.review.findFirst({
    where: { id, isDeleted: false },
    include: {
      user: { select: { id: true, name: true } },
      product: { select: { id: true, title: true } },
    },
  });

  if (!review) {
    throw new Error('Review not found.');
  }

  return review;
};

export const updateReview = async (
  id: string,
  userId: string,
  payload: { rating?: number; comment?: string }
) => {
  const review = await getReviewById(id);

  if (review.userId !== userId) {
    throw new Error('Forbidden. You can only update your own review.');
  }

  return await prisma.review.update({
    where: { id },
    data: payload,
  });
};

export const softDeleteReview = async (id: string, userId: string, role: string) => {
  const review = await getReviewById(id);

  if (review.userId !== userId && role !== 'ADMIN') {
    throw new Error('Forbidden. You can only delete your own review.');
  }

  return await prisma.review.update({
    where: { id },
    data: { isDeleted: true },
  });
};