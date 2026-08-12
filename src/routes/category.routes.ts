import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  softDeleteCategory,
} from '../services/category.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const categories = await getAllCategories();
    res.json(successResponse('Categories retrieved', categories));
  } catch (err: any) {
    res.status(500).json(errorResponse(err.message));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const category = await getCategoryById(req.params.id);
    res.json(successResponse('Category retrieved', category));
  } catch (err: any) {
    res.status(404).json(errorResponse(err.message, 404));
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json(errorResponse('Name is required', 400));
    const category = await createCategory({ name, description });
    res.status(201).json(successResponse('Category created', category));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, description } = req.body;
    const id = req.params.id as string;
    const category = await updateCategory(id, { name, description });
    res.json(successResponse('Category updated', category));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const id = req.params.id as string;
    await softDeleteCategory(id);
    res.json(successResponse('Category soft-deleted', null));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

export default router;
