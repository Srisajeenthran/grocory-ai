import express from 'express';
import { register, login, getMe, updateMe, getStaff, addStaff, updateStaff, deleteStaff } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);

// Staff Management
router.get('/staff', authenticate, getStaff);
router.post('/staff', authenticate, addStaff);
router.put('/staff/:id', authenticate, updateStaff);
router.delete('/staff/:id', authenticate, deleteStaff);

export default router;
