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

    // Logic: Exact Barcode match first
    const barcodeMatch = await Product.findOne({ where: { barcode: q } });
    if (barcodeMatch) {
      return res.json([barcodeMatch]);
    }

    // Logic: Fuzzy search
    const products = await Product.findAll({
      where: {
        [Op.or]: [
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

// POST /api/products/:id/restock
exports.restockProduct = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { quantity, newBuyPrice } = req.body;
        
        // 1. Find Product
        const product = await Product.findByPk(id, { transaction: t });
        if(!product) throw new Error("Product not found");
        
        // 2. Update Stock
        await product.increment('stock_quantity', { by: quantity, transaction: t });
        
        // 3. Update Price if provided
        if(newBuyPrice && newBuyPrice > 0) {
            product.buy_price = newBuyPrice;
            await product.save({ transaction: t });
        }
        
        // 4. Log Inventory Change
        await InventoryLog.create({
             product_id: product.id,
             user_id: req.user?.id || 1, // Default to admin/system if no auth
             change_amount: quantity,
             reason: 'Restock',
             timestamp: new Date()
        }, { transaction: t });
        
        await t.commit();
        res.json({ success: true, product });
    } catch(e) {
        await t.rollback();
        console.error('Restock Error', e);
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
    if (!q) return res.json([]);

    // Search by Name or Phone Number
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
    console.error('Customer Search Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// POST /api/customers
exports.createCustomer = async (req, res) => {
  try {
    const { name, phoneNumber, gstin, address } = req.body;

    // Basic Validation
    if (!name || !phoneNumber) {
      return res.status(400).json({ error: "Name and Phone Number are required" });
    }

    // Check for existing customer by Phone
    const existing = await Customer.findOne({ where: { phone_number: phoneNumber } });
    if (existing) {
      return res.status(409).json({ error: "Customer with this phone number already exists", customer: existing });
    }

    const newCustomer = await Customer.create({
      name,
      phone_number: phoneNumber,
      gstin,
      address,
      current_credit_balance: 0.00
    });

    res.status(201).json(newCustomer);
  } catch (error) {
    console.error('Create Customer Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==========================================
// SALES CONTROLLERS
// ==========================================

// POST /api/sales
exports.processSale = async (req, res) => {
  const t = await sequelize.transaction(); // Start Transaction

  try {
    const { 
        customerId, // ID of selected customer
        customerName, // Fallback logic
        items, // items: [{ id: 1, quantity: 2 }]
        paymentStatus = 'Paid', // Values: 'Paid', 'Credit', 'Partial'
        amountPaid = 0 
    } = req.body; 

    if (!items || items.length === 0) {
      throw new Error("No items in sale");
    }

    // 1. Resolve Customer
    let customer;
    if (customerId) {
        customer = await Customer.findByPk(customerId, { transaction: t });
    } 
    
    // If no ID provided, or ID invalid, try name or fallback
    if (!customer) {
        if (customerName) {
           customer = await Customer.findOne({ where: { name: customerName }, transaction: t });
        }
        // Default to Walk-in (ID 1)
        if (!customer) {
           customer = await Customer.findByPk(1, { transaction: t });
        }
    }

    if (!customer) throw new Error("Could not identify customer");

    let saleTotal = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    const saleItemsData = [];

    // 2. Process Items & Check Stock
    for (const item of items) {
      const product = await Product.findByPk(item.id, { transaction: t });
      
      if (!product) {
        throw new Error(`Product ID ${item.id} not found`);
      }

      // Stock Check
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}. Requested: ${item.quantity}, Available: ${product.stock_quantity}`);
      }

      // Calculations (SellPrice is Inclusive)
      const lineTotal = product.sell_price * item.quantity;
      const basePrice = lineTotal / (1 + (product.gst_rate / 100));
      const taxAmount = lineTotal - basePrice;
      const cgst = taxAmount / 2;
      const sgst = taxAmount / 2;

      saleTotal += lineTotal;
      totalCGST += cgst;
      totalSGST += sgst;

      saleItemsData.push({
        product_id: product.id,
        quantity: item.quantity,
        price_at_sale: product.sell_price,
        gst_rate: product.gst_rate,
        cgst_amount: cgst,
        sgst_amount: sgst,
        total_amount: lineTotal
      });

      // Deduct Stock
      await product.decrement('stock_quantity', { by: item.quantity, transaction: t });

      // Inventory Log
      await InventoryLog.create({
        product_id: product.id,
        user_id: req.user ? req.user.id : 1, 
        change_amount: -item.quantity,
        reason: 'Sale',
        timestamp: new Date()
      }, { transaction: t });
    }

    // 3. Calculate Balances & Update Credit
    let balanceDue = 0;
    if (paymentStatus === 'Credit') {
        balanceDue = saleTotal;
    } else if (paymentStatus === 'Partial') {
        balanceDue = saleTotal - amountPaid;
    }

    // CRITICAL: Update Customer Balance if credit is taken
    if (balanceDue > 0) {
        await customer.increment('current_credit_balance', { by: balanceDue, transaction: t });
    }

    // 4. Create Sale Record
    const sale = await Sale.create({
      customer_id: customer.id,
      customer_name: customer.name, 
      date: new Date(),
      total_amount: saleTotal,
      cgst_total: totalCGST,
      sgst_total: totalSGST,
      gst_total: totalCGST + totalSGST,
      payment_status: paymentStatus,
      balance_due: balanceDue
    }, { transaction: t });

    // 5. Create SaleItems
    const saleItemsWithId = saleItemsData.map(si => ({ ...si, sale_id: sale.id }));
    await SaleItem.bulkCreate(saleItemsWithId, { transaction: t });

    await t.commit();

    // 6. Response
    const finalInvoice = await Sale.findByPk(sale.id, {
      include: [{ model: SaleItem, include: [Product] }]
    });

    res.status(201).json(finalInvoice);

  } catch (error) {
    await t.rollback();
    console.error('Sale Processing Error:', error);
    res.status(400).json({ error: error.message });
  }
};