import express from 'express';
import { createOrder, getOrders } from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, createOrder);
router.get('/', authenticate, authorize(['admin', 'manager']), getOrders);

export default router;
