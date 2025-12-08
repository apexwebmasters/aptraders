/**
 * REFERENCE IMPLEMENTATION: Node.js (Express) + Sequelize API Controllers
 * 
 * Dependencies: express, sequelize, models (Product, Sale, SaleItem, InventoryLog, Customer)
 */

const { Product, Sale, SaleItem, InventoryLog, Customer, sequelize } = require('../models');
const { Op } = require('sequelize');

// ==========================================
// PRODUCT CONTROLLERS
// ==========================================

// GET /api/products/search?q=...
exports.searchProducts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { barcode: q },
          { name: { [Op.iLike]: `%${q}%` } },
          { sku: { [Op.iLike]: `%${q}%` } },
          { search_tags: { [Op.iLike]: `%${q}%` } }
        ]
      },
      limit: 20
    });

    return res.json(products);
  } catch (error) {
    console.error('Search Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// GET /api/products/low-stock
exports.getLowStockItems = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: {
        stock_quantity: {
          [Op.lte]: sequelize.col('low_stock_threshold')
        }
      },
      order: [['stock_quantity', 'ASC']]
    });
    res.json(products);
  } catch (error) {
    console.error('Low Stock Fetch Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// POST /api/products/:id/restock
exports.restockProduct = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { quantity, newBuyPrice } = req.body;
        
        const product = await Product.findByPk(id, { transaction: t });
        if(!product) throw new Error("Product not found");
        
        await product.increment('stock_quantity', { by: quantity, transaction: t });
        
        if(newBuyPrice && newBuyPrice > 0) {
            product.buy_price = newBuyPrice;
            await product.save({ transaction: t });
        }
        
        await InventoryLog.create({
             product_id: product.id,
             user_id: req.user?.id || 1, 
             change_amount: quantity,
             reason: 'Restock',
             timestamp: new Date()
        }, { transaction: t });
        
        await t.commit();
        res.json({ success: true, product });
    } catch(e) {
        await t.rollback();
        res.status(500).json({error: e.message});
    }
}

// ==========================================
// CUSTOMER CONTROLLERS
// ==========================================

// GET /api/customers/search?q=...
exports.searchCustomers = async (req, res) => {
  try {
    const { q } = req.query;
    const customers = await Customer.findAll({
      where: {
        [Op.or]: [
          { phone_number: { [Op.like]: `%${q}%` } },
          { name: { [Op.iLike]: `%${q}%` } }
        ]
      },
      limit: 10
    });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// POST /api/customers
exports.createCustomer = async (req, res) => {
  try {
    const { name, phoneNumber, address } = req.body;
    const newCustomer = await Customer.create({
      name,
      phone_number: phoneNumber,
      address,
      current_credit_balance: 0.00
    });
    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// SALES CONTROLLERS
// ==========================================

// GET /api/sales/history
exports.getSalesHistory = async (req, res) => {
  try {
    // 1. Get recent transactions
    const history = await Sale.findAll({
      limit: 50,
      order: [['date', 'DESC']],
      include: [{ model: Customer, attributes: ['name'] }]
    });

    // 2. Calculate Today's Revenue
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    
    const revenueToday = await Sale.sum('total_amount', {
      where: {
        date: { [Op.gte]: startOfToday }
      }
    });

    res.json({
      history,
      revenueToday: revenueToday || 0
    });
  } catch (error) {
    console.error('Sales History Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// POST /api/sales
exports.processSale = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { customerId, items, paymentStatus = 'Paid', amountPaid = 0 } = req.body; 

    const customer = await Customer.findByPk(customerId || 1, { transaction: t });
    
    let saleTotal = 0;
    const saleItemsData = [];
    let totalCGST = 0; 
    let totalSGST = 0;

    for (const item of items) {
      const product = await Product.findByPk(item.id, { transaction: t });
      if (product.stock_quantity < item.quantity) throw new Error(`Insufficient stock: ${product.name}`);

      const lineTotal = product.sell_price * item.quantity;
      const basePrice = lineTotal / (1 + (product.gst_rate / 100));
      const tax = lineTotal - basePrice;

      saleTotal += lineTotal;
      totalCGST += tax/2;
      totalSGST += tax/2;

      saleItemsData.push({
        product_id: product.id,
        quantity: item.quantity,
        price_at_sale: product.sell_price,
        gst_rate: product.gst_rate,
        cgst_amount: tax/2,
        sgst_amount: tax/2,
        total_amount: lineTotal
      });

      await product.decrement('stock_quantity', { by: item.quantity, transaction: t });
    }

    let balanceDue = 0;
    if (paymentStatus === 'Credit') balanceDue = saleTotal;
    else if (paymentStatus === 'Partial') balanceDue = saleTotal - amountPaid;

    if (balanceDue > 0) {
        await customer.increment('current_credit_balance', { by: balanceDue, transaction: t });
    }

    const sale = await Sale.create({
      customer_id: customer.id,
      customer_name: customer.name, 
      date: new Date(),
      total_amount: saleTotal,
      gst_total: totalCGST + totalSGST,
      cgst_total: totalCGST,
      sgst_total: totalSGST,
      payment_status: paymentStatus,
      balance_due: balanceDue
    }, { transaction: t });

    const saleItemsWithId = saleItemsData.map(si => ({ ...si, sale_id: sale.id }));
    await SaleItem.bulkCreate(saleItemsWithId, { transaction: t });

    await t.commit();
    res.status(201).json(sale);

  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};