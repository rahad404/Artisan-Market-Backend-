import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { getProfile, updateProfile, softDeleteUser } from '../services/user.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();
router.use(authenticate);

router.get('/me', async (req, res) => {
  try {
    const user = await getProfile(req.user!.id);
    res.json(successResponse('Profile retrieved', user));
  } catch (err: any) {
    res.status(404).json(errorResponse(err.message, 404));
  }
});

router.put('/me', async (req, res) => {
  try {
    const { firstName, lastName, avatar } = req.body;
    const user = await updateProfile(req.user!.id, { firstName, lastName, avatar });
    res.json(successResponse('Profile updated', user));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

router.delete('/me', async (req, res) => {
  try {
    await softDeleteUser(req.user!.id);
    res.json(successResponse('Account soft-deleted', null));
  } catch (err: any) {
    res.status(400).json(errorResponse(err.message, 400));
  }
});

export default router;
