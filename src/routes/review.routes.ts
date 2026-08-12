import { Router, Response } from 'express';
import {
  createReview,
  getAllReviews,
  getReviewById,
  updateReview,
  softDeleteReview,
} from '../services/review.service';
import { authenticate, AuthenticatedRequest } from '../lib/auth.middleware';

const router = Router();

// GET /api/reviews (Public)
router.get('/', async (req, res: Response) => {
  try {
    const result = await getAllReviews();
    return res.status(200).json({
      success: true,
      message: 'Reviews retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/reviews/:id (Public)
router.get('/:id', async (req, res: Response) => {
  try {
    const id = req.params.id as string;
    const result = await getReviewById(id);
    return res.status(200).json({
      success: true,
      message: 'Review retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(404).json({ success: false, message: error.message });
  }
});

// POST /api/reviews (Protected: Authenticated users)
router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { rating, comment, productId } = req.body;
    const userId = req.user?.userId as string;

    if (!rating || !comment || !productId) {
      return res.status(400).json({
        success: false,
        message: 'Rating, comment, and productId are required.',
      });
    }

    const result = await createReview({
      rating: Number(rating),
      comment,
      productId,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/reviews/:id (Protected: Review Owner)
router.put('/:id', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId as string;

    const result = await updateReview(id, userId, req.body);
    return res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/reviews/:id (Protected: Owner or Admin)
router.delete('/:id', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId as string;
    const role = req.user?.role as string;

    await softDeleteReview(id, userId, role);
    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
      data: null,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

export default router;