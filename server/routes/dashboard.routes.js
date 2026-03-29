import express from 'express';
import { getDashboardStats, getReportsData } from '../controllers/dashboardController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', authenticate, authorize(['admin', 'manager']), getDashboardStats);
router.get('/reports', authenticate, authorize(['admin', 'manager']), getReportsData);

export default router;
