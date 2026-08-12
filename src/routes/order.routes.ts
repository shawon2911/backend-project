import { Router, Response } from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  softDeleteOrder,
} from '../services/order.service';
import { authenticate, authorizeRoles, AuthenticatedRequest } from '../lib/auth.middleware';
import { OrderStatus } from '@prisma/client';

const router = Router();

// POST /api/orders (Protected: Authenticated users)
router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId as string;
    const { items } = req.body;

    const result = await createOrder(userId, items);
    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// GET /api/orders (Protected: Admin gets all, User gets theirs)
router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId as string;
    const role = req.user?.role as string;

    const result = await getAllOrders(userId, role);
    return res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/orders/:id (Protected)
router.get('/:id', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId as string;
    const role = req.user?.role as string;

    const result = await getOrderById(id, userId, role);
    return res.status(200).json({
      success: true,
      message: 'Order retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(404).json({ success: false, message: error.message });
  }
});

// PATCH /api/orders/:id/status (Protected: ADMIN only)
router.patch('/:id/status', authenticate, authorizeRoles('ADMIN'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${Object.values(OrderStatus).join(', ')}`,
      });
    }

    const result = await updateOrderStatus(id, status as OrderStatus);
    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/orders/:id (Protected: ADMIN only - Soft Delete)
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    await softDeleteOrder(id);

    return res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: null,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

export default router;