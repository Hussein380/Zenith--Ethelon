const express = require('express');
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// All order routes are protected
router.use(auth);

// Create order
router.post(
  '/',
  [
    body('shippingAddress.street').notEmpty().withMessage('Street is required'),
    body('shippingAddress.city').notEmpty().withMessage('City is required'),
    body('shippingAddress.state').notEmpty().withMessage('State is required'),
    body('shippingAddress.zipCode').notEmpty().withMessage('Zip code is required'),
    body('shippingAddress.country').notEmpty().withMessage('Country is required'),
    body('paymentMethod').isIn(['credit_card', 'paypal', 'cash_on_delivery']).withMessage('Invalid payment method')
  ],
  validate,
  orderController.createOrder
);

// Get user's orders
router.get('/', orderController.getOrders);

// Get single order
router.get('/:id', orderController.getOrder);

// Cancel order
router.put('/:id/cancel', orderController.cancelOrder);

// Admin routes
router.get('/admin/all', adminOnly, orderController.getAllOrders);
router.put(
  '/admin/:id',
  adminOnly,
  [
    body('orderStatus').optional().isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
    body('paymentStatus').optional().isIn(['pending', 'completed', 'failed', 'refunded'])
  ],
  validate,
  orderController.updateOrderStatus
);

module.exports = router;
