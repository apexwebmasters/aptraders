const express = require('express');
const router = express.Router();
const mainController = require('../controllers/mainController');

// Products
router.get('/products/search', mainController.searchProducts);
router.get('/products/low-stock', mainController.getLowStockItems); // NEW
router.post('/products/:id/restock', mainController.restockProduct);

// Customers
router.get('/customers/search', mainController.searchCustomers);
router.post('/customers', mainController.createCustomer);

// Sales
router.get('/sales/history', mainController.getSalesHistory); // NEW
router.post('/sales', mainController.processSale);

module.exports = router;