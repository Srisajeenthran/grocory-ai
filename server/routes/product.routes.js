import express from 'express';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, getProducts);
router.post('/', authenticate, authorize(['admin', 'manager']), addProduct);
router.put('/:id', authenticate, authorize(['admin', 'manager']), updateProduct);
router.delete('/:id', authenticate, authorize(['admin']), deleteProduct);

export default router;
