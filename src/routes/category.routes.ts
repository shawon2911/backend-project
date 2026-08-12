import { Router, Request, Response } from 'express';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  softDeleteCategory,
} from '../services/category.service';
import { authenticate, authorizeRoles } from '../lib/auth.middleware';

const router = Router();

// GET /api/categories (Public)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await getAllCategories();
    return res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch categories',
    });
  }
});

// GET /api/categories/:id (Public)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string; // 👈 id as string
    const result = await getCategoryById(id);
    return res.status(200).json({
      success: true,
      message: 'Category retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message || 'Category not found',
    });
  }
});

// POST /api/categories (Protected: ADMIN only)
router.post('/', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const result = await createCategory(name);
    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/categories/:id (Protected: ADMIN only)
router.put('/:id', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    const id = req.params.id as string; // 👈 TypeScript-কে নিশ্চিত করে বলে দেওয়া হলো এটি একটি string

    const result = await updateCategory(id, name);
    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/categories/:id (Protected: ADMIN only - Soft Delete)
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string; // 👈 TypeScript-কে নিশ্চিত করে বলে দেওয়া হলো এটি একটি string

    await softDeleteCategory(id);
    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
      data: null,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

export default router;