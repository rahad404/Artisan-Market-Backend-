import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { getReviewsForProduct, createReview, softDeleteReview } from '../services/review.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();

router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await getReviewsForProduct(req.params.productId);
    res.json(successResponse('Reviews retrieved', reviews));
  } catch (err: any) {
    res.status(500).json(errorResponse(err.message));
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { rating, comment, productId } = req.body;
    if (!rating || !productId) {
      return res.status(400).json(errorResponse('Rating and productId required', 400));
    }
    const review = await createReview({
      rating: parseInt(rating),
      comment,
      productId,
      userId: req.user!.id,
    });
    res.status(201).json(successResponse('Review created', review));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const id = req.params.id as string;
    await softDeleteReview(id, req.user!.id);
    res.json(successResponse('Review soft-deleted', null));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

export default router;
