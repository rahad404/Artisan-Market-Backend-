import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  createOrder,
  getOrdersForUser,
  getOrderById,
  updateOrderStatus,
  softDeleteOrder,
} from '../services/order.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();
router.use(authenticate);

router.post('/', async (req, res) => {
  try {
    const { shippingAddress, items } = req.body;
    if (!shippingAddress || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json(errorResponse('Valid shippingAddress and items array required', 400));
    }
    const order = await createOrder({
      userId: req.user!.id,
      shippingAddress,
      items,
    });
    res.status(201).json(successResponse('Order placed', order));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.get('/', async (req, res) => {
  try {
    const orders = await getOrdersForUser(req.user!.id);
    res.json(successResponse('Orders retrieved', orders));
  } catch (err: any) {
    res.status(500).json(errorResponse(err.message));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await getOrderById(req.params.id, req.user!.id);
    res.json(successResponse('Order retrieved', order));
  } catch (err: any) {
    res.status(404).json(errorResponse(err.message, 404));
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json(errorResponse('Status required', 400));
    const order = await updateOrderStatus(req.params.id, status, req.user!.id);
    res.json(successResponse('Order status updated', order));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await softDeleteOrder(req.params.id, req.user!.id);
    res.json(successResponse('Order soft-deleted', null));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

export default router;
