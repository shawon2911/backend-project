import prisma from '../lib/prisma';
import { OrderStatus } from '@prisma/client';

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export const createOrder = async (userId: string, items: OrderItemInput[]) => {
  if (!items || items.length === 0) {
    throw new Error('An order must contain at least one item.');
  }

  // Use a Prisma transaction to ensure order + orderItems succeed together
  return await prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const product = await tx.product.findFirst({
        where: { id: item.productId, isDeleted: false },
      });

      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found.`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.title}`);
      }

      // Deduct stock
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: product.stock - item.quantity },
      });

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      preparedItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Create Order with nested items
    return await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: OrderStatus.PENDING,
        items: {
          create: preparedItems,
        },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true, price: true } },
          },
        },
      },
    });
  });
};

export const getAllOrders = async (userId: string, role: string) => {
  // If ADMIN, fetch all orders. If USER, fetch only user's orders.
  const whereCondition = role === 'ADMIN' ? { isDeleted: false } : { userId, isDeleted: false };

  return await prisma.order.findMany({
    where: whereCondition,
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, title: true, price: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getOrderById = async (id: string, userId: string, role: string) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, title: true, price: true } },
        },
      },
    },
  });

  if (!order) {
    throw new Error('Order not found.');
  }

  if (role !== 'ADMIN' && order.userId !== userId) {
    throw new Error('Forbidden access to this order.');
  }

  return order;
};

export const updateOrderStatus = async (id: string, status: OrderStatus) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
  });

  if (!order) {
    throw new Error('Order not found.');
  }

  return await prisma.order.update({
    where: { id },
    data: { status },
  });
};

export const softDeleteOrder = async (id: string) => {
  const order = await prisma.order.findFirst({
    where: { id, isDeleted: false },
  });

  if (!order) {
    throw new Error('Order not found.');
  }

  return await prisma.order.update({
    where: { id },
    data: { isDeleted: true },
  });
};