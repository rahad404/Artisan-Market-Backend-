import { Router } from 'express';
import { registerUser, loginUser } from '../services/auth.service';
import { successResponse, errorResponse } from '../lib/response';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json(errorResponse('All fields are required', 400));
    }
    const user = await registerUser({ email, password, firstName, lastName });
    return res.status(201).json(successResponse('User registered successfully', user));
  } catch (err: any) {
    return res.status(400).json(errorResponse(err.message, 400));
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json(errorResponse('Email and password required', 400));
    }
    const result = await loginUser(email, password);
    return res.status(200).json(successResponse('Login successful', result));
  } catch (err: any) {
    return res.status(401).json(errorResponse(err.message, 401));
  }
});

export default router;
