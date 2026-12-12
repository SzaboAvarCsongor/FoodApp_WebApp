import express from 'express';
import { createSurprise } from '../controllers/surpriseController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', requireAuth, requireRole('CUSTOMER'), createSurprise);

export default router;