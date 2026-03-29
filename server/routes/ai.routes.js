import express from 'express';
import { handleAIChat, getHistory } from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';
import { buildShopContext } from '../middleware/aiContextBuilder.js';

const router = express.Router();

router.post('/chat', authenticate, buildShopContext, handleAIChat);
router.get('/history', authenticate, getHistory);

export default router;
