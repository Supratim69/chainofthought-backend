// src/routes/user.ts
import { Router } from 'express';
import { createOrUpdateUser, getCurrentUser } from '../controllers/userController';

const router = Router();

/**
 * POST /api/user
 * body: { displayName: string, userId?: string }
 */
router.post('/', createOrUpdateUser);

/**
 * GET /api/user
 * reads cookie ct_user and returns user if found
 */
router.get('/', getCurrentUser);

export default router;
