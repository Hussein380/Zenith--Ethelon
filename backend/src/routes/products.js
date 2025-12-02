const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Public routes
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProduct);

// Admin routes
router.post(
  '/',
  auth,
  adminOnly,
  [
    body('name').notEmpty().withMessage('Product name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('category').notEmpty().withMessage('Category is required')
  ],
  validate,
  productController.createProduct
);

router.put(
  '/:id',
  auth,
  adminOnly,
  [
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer')
  ],
  validate,
  productController.updateProduct
);

router.delete('/:id', auth, adminOnly, productController.deleteProduct);

module.exports = router;
