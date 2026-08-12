import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
} from '../services/product.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { categoryId, status } = req.query;
    const products = await getAllProducts({
      categoryId: categoryId as string,
      status: status as any,
    });
    res.json(successResponse('Products retrieved', products));
  } catch (err: any) {
    res.status(500).json(errorResponse(err.message));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    res.json(successResponse('Product retrieved', product));
  } catch (err: any) {
    res.status(404).json(errorResponse(err.message, 404));
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, description, price, stock, categoryId, status } = req.body;
    if (!name || !description || !price || !stock || !categoryId) {
      return res.status(400).json(errorResponse('Missing required fields', 400));
    }
    const product = await createProduct({
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId,
      sellerId: req.user!.id,
      status,
    });
    res.status(201).json(successResponse('Product created', product));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, description, price, stock, categoryId, status } = req.body;
    const id = req.params.id as string;
    const product = await updateProduct(id, {
      name,
      description,
      price: price ? parseFloat(price) : undefined,
      stock: stock ? parseInt(stock) : undefined,
      categoryId,
      status,
    });
    res.json(successResponse('Product updated', product));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const id = req.params.id as string;
    await softDeleteProduct(id);
    res.json(successResponse('Product soft-deleted', null));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

export default router;
