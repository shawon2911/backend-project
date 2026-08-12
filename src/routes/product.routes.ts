import { Router, Request, Response } from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  softDeleteProduct,
} from '../services/product.service';
import { authenticate, authorizeRoles } from '../lib/auth.middleware';

const router = Router();

// GET /api/products (Public)
router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await getAllProducts();
    return res.status(200).json({
      success: true,
      message: 'Products retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve products',
    });
  }
});

// GET /api/products/:id (Public)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const result = await getProductById(id);
    return res.status(200).json({
      success: true,
      message: 'Product retrieved successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message || 'Product not found',
    });
  }
});

// POST /api/products (Protected: ADMIN only)
router.post('/', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const { title, description, price, stock, categoryId } = req.body;

    if (!title || !description || price === undefined || stock === undefined || !categoryId) {
      return res.status(400).json({
        success: false,
        message: 'All fields (title, description, price, stock, categoryId) are required.',
      });
    }

    const result = await createProduct({
      title,
      description,
      price: Number(price),
      stock: Number(stock),
      categoryId: categoryId as string,
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/products/:id (Protected: ADMIN only)
router.put('/:id', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const result = await updateProduct(id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/products/:id (Protected: ADMIN only - Soft Delete)
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await softDeleteProduct(id);

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: null,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

export default router;