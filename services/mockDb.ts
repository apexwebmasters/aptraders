
import { Product, Category, Brand, Sale, SaleItem, InventoryLog, Customer, AppSettings, Quotation, CartItem, User, UserRole, Supplier, Purchase, PurchaseItem } from '../types';

// Updated Categories
const INITIAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Paints' },
  { id: 2, name: 'Plumbing' },
  { id: 3, name: 'Electrical' },
  { id: 4, name: 'Hardware' },
  { id: 5, name: 'Construction' },
];

// Updated Brands
const INITIAL_BRANDS: Brand[] = [
  { id: 1, name: 'Asian Paints' },
  { id: 2, name: 'Finolex' },
  { id: 3, name: 'Birla White' },
  { id: 4, name: 'Taparia' },
  { id: 5, name: 'Ashirvad' },
  { id: 6, name: 'Sudhakar' },
  { id: 7, name: 'Local' },
  { id: 8, name: 'Dr. Fixit' },
  { id: 9, name: 'JK Cement' },
  { id: 10, name: 'GM' },
  { id: 11, name: 'Bosch' },
  { id: 12, name: 'Pidilite' },
  { id: 13, name: 'Syska' },
  { id: 14, name: 'Abro' },
  { id: 15, name: 'Sintex' },
  { id: 16, name: 'Ultratech' },
];

// Mapped Products from User CSV
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Asian Paints Royale Base White (1L)',
    brand_id: 1,
    category_id: 1,
    sku: 'AP-ROY-001',
    barcode: '890101',
    hsn_code: '3209',
    buy_price: 480,
    sell_price: 550,
    wholesale_price: 520,
    stock_quantity: 24,
    unit_type: 'ltr',
    search_tags: 'royale luxury interior paint shine, paint, color',
    low_stock_threshold: 5,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 2,
    name: 'Birla White Wall Care Putty (40kg)',
    brand_id: 3,
    category_id: 5,
    sku: 'BW-PUT-40',
    barcode: '890102',
    hsn_code: '3214',
    buy_price: 780,
    sell_price: 890,
    wholesale_price: 840,
    stock_quantity: 50,
    unit_type: 'bag',
    search_tags: 'white cement putty wallcare smooth, wall care',
    low_stock_threshold: 10,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 3,
    name: 'Ashirvad CPVC Pipe 1 inch (3m)',
    brand_id: 5,
    category_id: 2,
    sku: 'ASH-CPVC-1',
    barcode: '890103',
    hsn_code: '3917',
    buy_price: 260,
    sell_price: 340,
    wholesale_price: 300,
    stock_quantity: 100,
    unit_type: 'pcs',
    search_tags: 'hot water pipe plumbing, cpvc, nalla',
    low_stock_threshold: 20,
    gst_rate: 18
  },
  {
    id: 4,
    name: 'Sudhakar PVC Pipe 4 inch (6m)',
    brand_id: 6,
    category_id: 2,
    sku: 'SUD-PVC-4',
    barcode: '890104',
    hsn_code: '3917',
    buy_price: 450,
    sell_price: 550,
    wholesale_price: 500,
    stock_quantity: 40,
    unit_type: 'pcs',
    search_tags: 'drainage pipe mori pipe bathroom, pvc, sudhakar',
    low_stock_threshold: 10,
    gst_rate: 18
  },
  {
    id: 5,
    name: 'Finolex FR Wire 1.5 sqmm Red',
    brand_id: 2,
    category_id: 3,
    sku: 'FIN-1.5-R',
    barcode: '890105',
    hsn_code: '8544',
    buy_price: 1300,
    sell_price: 1550,
    wholesale_price: 1420,
    stock_quantity: 25,
    unit_type: 'box',
    search_tags: 'copper wire electric cable wiring, finolex, red wire',
    low_stock_threshold: 5,
    gst_rate: 18
  },
  {
    id: 6,
    name: 'Iron Nails 2 inch (Loose)',
    brand_id: 7,
    category_id: 4,
    sku: 'NAIL-2IN',
    barcode: '890106',
    hsn_code: '7317',
    buy_price: 70,
    sell_price: 100,
    wholesale_price: 85,
    stock_quantity: 200,
    unit_type: 'kg',
    search_tags: 'meku khila killa iron, nails, construction',
    low_stock_threshold: 20,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 7,
    name: 'Dr. Fixit 301 SBR Latex (1kg)',
    brand_id: 8,
    category_id: 5,
    sku: 'DRF-301',
    barcode: '890107',
    hsn_code: '3824',
    buy_price: 360,
    sell_price: 430,
    wholesale_price: 395,
    stock_quantity: 30,
    unit_type: 'ltr',
    search_tags: 'waterproofing leakage chemical, dr fixit, roof',
    low_stock_threshold: 5,
    gst_rate: 18
  },
  {
    id: 8,
    name: 'Paint Brush 4 inch',
    brand_id: 7,
    category_id: 1,
    sku: 'BRUSH-4',
    barcode: '890108',
    hsn_code: '9603',
    buy_price: 90,
    sell_price: 140,
    wholesale_price: 110,
    stock_quantity: 60,
    unit_type: 'pcs',
    search_tags: 'kuchi painting brush, wall paint tool',
    low_stock_threshold: 10,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 9,
    name: 'JK White Cement (1kg)',
    brand_id: 9,
    category_id: 5,
    sku: 'JK-WHT-1',
    barcode: '890109',
    hsn_code: '2523',
    buy_price: 28,
    sell_price: 45,
    wholesale_price: 35,
    stock_quantity: 150,
    unit_type: 'pkt',
    search_tags: 'white cement sunnam, jk cement, small pack',
    low_stock_threshold: 25,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 10,
    name: 'Asian Paints Ace Exterior (20L)',
    brand_id: 1,
    category_id: 1,
    sku: 'AP-ACE-20',
    barcode: '890110',
    hsn_code: '3209',
    buy_price: 3100,
    sell_price: 3600,
    wholesale_price: 3350,
    stock_quantity: 10,
    unit_type: 'bucket',
    search_tags: 'bucket paint outside wall weather, exterior paint, ace',
    low_stock_threshold: 2,
    gst_rate: 18
  },
  {
    id: 11,
    name: 'GM Modular Switch 1 Way',
    brand_id: 10,
    category_id: 3,
    sku: 'GM-SW-1',
    barcode: '890111',
    hsn_code: '8536',
    buy_price: 22,
    sell_price: 40,
    wholesale_price: 30,
    stock_quantity: 300,
    unit_type: 'pcs',
    search_tags: 'light button switch board, gm switch',
    low_stock_threshold: 50,
    gst_rate: 18
  },
  {
    id: 12,
    name: 'Binding Wire (Black)',
    brand_id: 7,
    category_id: 5,
    sku: 'BIND-WIRE',
    barcode: '890112',
    hsn_code: '7217',
    buy_price: 65,
    sell_price: 90,
    wholesale_price: 75,
    stock_quantity: 500,
    unit_type: 'kg',
    search_tags: 'sannam wire rod wire centering, black wire',
    low_stock_threshold: 50,
    gst_rate: 18
  },
  {
    id: 13,
    name: '4 inch Cutting Wheel',
    brand_id: 11,
    category_id: 4,
    sku: 'CW-4IN',
    barcode: '890113',
    hsn_code: '6804',
    buy_price: 35,
    sell_price: 60,
    wholesale_price: 45,
    stock_quantity: 100,
    unit_type: 'pcs',
    search_tags: 'grinder blade cutting disc, bosch wheel',
    low_stock_threshold: 20,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 14,
    name: 'M-Seal Regular (Small)',
    brand_id: 12,
    category_id: 2,
    sku: 'MSEAL-S',
    barcode: '890114',
    hsn_code: '3506',
    buy_price: 8,
    sell_price: 10,
    wholesale_price: 9,
    stock_quantity: 100,
    unit_type: 'pkt',
    search_tags: 'leakage seal pipe paste, mseal, epoxy',
    low_stock_threshold: 20,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 15,
    name: 'Syska LED Bulb 9W',
    brand_id: 13,
    category_id: 3,
    sku: 'LED-9W',
    barcode: '890115',
    hsn_code: '8539',
    buy_price: 75,
    sell_price: 100,
    wholesale_price: 85,
    stock_quantity: 100,
    unit_type: 'pcs',
    search_tags: 'light bulb white light, led, syska',
    low_stock_threshold: 15,
    gst_rate: 12,
    is_quick_key: true
  },
  {
    id: 16,
    name: 'Paint Roller Royal 9 inch',
    brand_id: 1,
    category_id: 1,
    sku: 'ROLL-9',
    barcode: '890116',
    hsn_code: '9603',
    buy_price: 180,
    sell_price: 250,
    wholesale_price: 210,
    stock_quantity: 40,
    unit_type: 'pcs',
    search_tags: 'roller brush wall painting, asian paints tool',
    low_stock_threshold: 5,
    gst_rate: 18
  },
  {
    id: 17,
    name: 'Star Head Screws 1.5 inch',
    brand_id: 7,
    category_id: 4,
    sku: 'SCR-STAR',
    barcode: '890117',
    hsn_code: '7318',
    buy_price: 180,
    sell_price: 280,
    wholesale_price: 220,
    stock_quantity: 30,
    unit_type: 'box',
    search_tags: 'screw star head wood, hardware',
    low_stock_threshold: 5,
    gst_rate: 18
  },
  {
    id: 18,
    name: 'Masking Tape 1 inch',
    brand_id: 14,
    category_id: 1,
    sku: 'TAPE-1',
    barcode: '890118',
    hsn_code: '4811',
    buy_price: 25,
    sell_price: 40,
    wholesale_price: 32,
    stock_quantity: 80,
    unit_type: 'pcs',
    search_tags: 'paper tape painter tape, abro tape',
    low_stock_threshold: 10,
    gst_rate: 18,
    is_quick_key: true
  },
  {
    id: 19,
    name: 'Water Tank 500L 3 Layer',
    brand_id: 15,
    category_id: 2,
    sku: 'TANK-500',
    barcode: '890119',
    hsn_code: '3925',
    buy_price: 3200,
    sell_price: 4000,
    wholesale_price: 3600,
    stock_quantity: 4,
    unit_type: 'pcs',
    search_tags: 'water tank drum, sintex, 500l',
    low_stock_threshold: 1,
    gst_rate: 18
  },
  {
    id: 20,
    name: 'Ultratech Cement (50kg)',
    brand_id: 16,
    category_id: 5,
    sku: 'CMT-ULT',
    barcode: '890120',
    hsn_code: '2523',
    buy_price: 340,
    sell_price: 420,
    wholesale_price: 375,
    stock_quantity: 100,
    unit_type: 'bag',
    search_tags: 'cement bag concrete, ultratech',
    low_stock_threshold: 10,
    gst_rate: 28,
    is_quick_key: true
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: 'Walk-in Customer',
    phone_number: '0000000000',
    address: 'Guddimalkapur, Hyderabad',
    current_credit_balance: 0,
    customer_type: 'Retail'
  },
  {
    id: 2,
    name: 'Raju Plumber (Contractor)',
    phone_number: '9876543210',
    address: 'Mehdipatnam',
    current_credit_balance: 5000,
    customer_type: 'Wholesale'
  }
];

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Asian Paints Dealer', contact_person: 'Ramesh Gupta', phone: '9848012345', balance_payable: 15000, address: 'Abids, Hyderabad' },
  { id: 2, name: 'Finolex Distributor', contact_person: 'Suresh Reddy', phone: '9848067890', balance_payable: 5000, address: 'Ranigunj, Secunderabad' },
  { id: 3, name: 'Local Hardware Wholesale', contact_person: 'Mahaveer', phone: '9000100020', balance_payable: 0, address: 'Begum Bazar' },
];

const INITIAL_SETTINGS: AppSettings = {
  storeName: "AP Traders",
  storeAddress: "Guddimalkapur, Hyderabad, Telangana, 500028",
  storePhone: "99852 76969",
  storeGstin: "",
  defaultGstRate: 18
};

const INITIAL_USERS: User[] = [
  { id: 1, username: 'owner', password: '123', role: UserRole.SUPER_ADMIN, full_name: 'Store Owner' },
  { id: 2, username: 'admin', password: '123', role: UserRole.ADMIN, full_name: 'Manager' },
  { id: 3, username: 'staff', password: '123', role: UserRole.STAFF, full_name: 'Counter Staff' },
];

class MockDB {
  private products: Product[] = [];
  private sales: Sale[] = [];
  private saleItems: SaleItem[] = [];
  private inventoryLogs: InventoryLog[] = [];
  private customers: Customer[] = [];
  private suppliers: Supplier[] = [];
  private purchases: Purchase[] = [];
  private settings: AppSettings = INITIAL_SETTINGS;
  private quotations: Quotation[] = [];
  private users: User[] = [];
  
  constructor() {
    this.init();
  }

  private init() {
    try {
        const storedProds = localStorage.getItem('ap_products');
        if (storedProds) {
            const parsedStored = JSON.parse(storedProds);
            const existingIds = new Set(parsedStored.map((p: Product) => p.id));
            const newProducts = INITIAL_PRODUCTS.filter(p => !existingIds.has(p.id));
            this.products = [...parsedStored, ...newProducts];
            if(newProducts.length > 0) this.persist();
        } else {
            this.products = [...INITIAL_PRODUCTS];
        }

        const storedSales = localStorage.getItem('ap_sales');
        this.sales = storedSales ? JSON.parse(storedSales) : [];
        
        const storedSaleItems = localStorage.getItem('ap_sale_items');
        this.saleItems = storedSaleItems ? JSON.parse(storedSaleItems) : [];

        const storedLogs = localStorage.getItem('ap_logs');
        this.inventoryLogs = storedLogs ? JSON.parse(storedLogs) : [];

        const storedCustomers = localStorage.getItem('ap_customers');
        this.customers = storedCustomers ? JSON.parse(storedCustomers) : [...INITIAL_CUSTOMERS];

        const storedSuppliers = localStorage.getItem('ap_suppliers');
        this.suppliers = storedSuppliers ? JSON.parse(storedSuppliers) : [...INITIAL_SUPPLIERS];

        const storedPurchases = localStorage.getItem('ap_purchases');
        this.purchases = storedPurchases ? JSON.parse(storedPurchases) : [];

        const storedSettings = localStorage.getItem('ap_settings');
        this.settings = storedSettings ? JSON.parse(storedSettings) : INITIAL_SETTINGS;

        const storedQuotes = localStorage.getItem('ap_quotations');
        this.quotations = storedQuotes ? JSON.parse(storedQuotes) : [];

        const storedUsers = localStorage.getItem('ap_users');
        this.users = storedUsers ? JSON.parse(storedUsers) : [...INITIAL_USERS];

    } catch (e) {
        console.error("MockDB Init Failed, falling back to initial data", e);
        this.resetData();
    }
  }

  public resetData() {
      this.products = [...INITIAL_PRODUCTS];
      this.customers = [...INITIAL_CUSTOMERS];
      this.suppliers = [...INITIAL_SUPPLIERS];
      this.settings = INITIAL_SETTINGS;
      this.sales = [];
      this.saleItems = [];
      this.purchases = [];
      this.inventoryLogs = [];
      this.quotations = [];
      this.users = [...INITIAL_USERS];
      this.persist();
      window.location.reload();
  }

  // --- BACKUP & RESTORE ---
  public getDatabaseDump() {
      return {
          version: '1.0',
          timestamp: new Date().toISOString(),
          products: this.products,
          sales: this.sales,
          saleItems: this.saleItems,
          inventoryLogs: this.inventoryLogs,
          customers: this.customers,
          suppliers: this.suppliers,
          purchases: this.purchases,
          settings: this.settings,
          quotations: this.quotations,
          users: this.users
      };
  }

  public restoreDatabase(data: any) {
      if (!data || !data.products || !data.customers) {
          throw new Error("Invalid Backup File");
      }
      
      this.products = data.products || [];
      this.sales = data.sales || [];
      this.saleItems = data.saleItems || [];
      this.inventoryLogs = data.inventoryLogs || [];
      this.customers = data.customers || [];
      this.suppliers = data.suppliers || [];
      this.purchases = data.purchases || [];
      this.settings = data.settings || INITIAL_SETTINGS;
      this.quotations = data.quotations || [];
      this.users = data.users || [...INITIAL_USERS];
      
      this.persist();
      window.location.reload();
  }

  // Helpers
  private persist() {
    try {
        localStorage.setItem('ap_products', JSON.stringify(this.products));
        localStorage.setItem('ap_sales', JSON.stringify(this.sales));
        localStorage.setItem('ap_sale_items', JSON.stringify(this.saleItems));
        localStorage.setItem('ap_logs', JSON.stringify(this.inventoryLogs));
        localStorage.setItem('ap_customers', JSON.stringify(this.customers));
        localStorage.setItem('ap_suppliers', JSON.stringify(this.suppliers));
        localStorage.setItem('ap_purchases', JSON.stringify(this.purchases));
        localStorage.setItem('ap_settings', JSON.stringify(this.settings));
        localStorage.setItem('ap_quotations', JSON.stringify(this.quotations));
        localStorage.setItem('ap_users', JSON.stringify(this.users));
    } catch(e) {
        console.error("Failed to persist data to localStorage", e);
    }
  }

  // --- User / Auth Methods ---
  getUsers(): User[] {
    return this.users;
  }

  authenticate(username: string, password: string): User | undefined {
    // Basic mock authentication
    const user = this.users.find(u => u.username === username && u.password === password);
    return user;
  }

  addUser(user: Omit<User, 'id'>): void {
      const newId = Math.max(...this.users.map(u => u.id), 0) + 1;
      this.users.push({ ...user, id: newId });
      this.persist();
  }

  deleteUser(id: number): void {
      this.users = this.users.filter(u => u.id !== id);
      this.persist();
  }

  updateUser(updatedUser: User): void {
      const idx = this.users.findIndex(u => u.id === updatedUser.id);
      if (idx !== -1) {
          this.users[idx] = updatedUser;
          this.persist();
      }
  }

  // --- Settings Methods ---
  getSettings(): AppSettings {
      return this.settings;
  }

  updateSettings(newSettings: AppSettings) {
      this.settings = newSettings;
      this.persist();
  }

  // --- Product Methods ---
  getProducts(): Product[] {
    return this.products;
  }

  getProductById(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  searchProducts(query: string): Product[] {
    const q = query.trim();
    if (!q) return this.products;

    // 1. Exact Barcode Match (Priority)
    const barcodeMatch = this.products.find(p => p.barcode === q);
    if (barcodeMatch) return [barcodeMatch];

    // 2. Fuzzy Search (Name, Tags, SKU)
    const lowerQ = q.toLowerCase();
    return this.products.filter(p => 
      p.name.toLowerCase().includes(lowerQ) ||
      p.sku.toLowerCase().includes(lowerQ) ||
      p.search_tags.toLowerCase().includes(lowerQ)
    );
  }

  addProduct(product: Omit<Product, 'id'>): Product {
    const newId = Math.max(...this.products.map(p => p.id), 0) + 1;
    const newProduct = { ...product, id: newId };
    this.products.push(newProduct);
    
    // Log Opening Stock
    if (product.stock_quantity > 0) {
        this.inventoryLogs.push({
            id: Date.now(),
            product_id: newId,
            user_id: 1,
            change_amount: product.stock_quantity,
            reason: 'Restock', // Technically Opening Stock
            timestamp: new Date().toISOString()
        });
    }

    this.persist();
    return newProduct;
  }
  
  updateProduct(product: Product): void {
      const index = this.products.findIndex(p => p.id === product.id);
      if (index !== -1) {
          this.products[index] = product;
          this.persist();
      }
  }
  
  deleteProduct(id: number): void {
      this.products = this.products.filter(p => p.id !== id);
      this.persist();
  }

  restockProduct(productId: number, quantity: number, newBuyPrice: number): Product {
    const product = this.products.find(p => p.id === productId);
    if (!product) throw new Error("Product not found");

    // Update Stock
    product.stock_quantity += quantity;
    
    // Update Cost Price if provided
    if (newBuyPrice > 0) {
        product.buy_price = newBuyPrice;
    }

    // Log Transaction
    this.inventoryLogs.push({
        id: Date.now() + Math.random(),
        product_id: productId,
        user_id: 1,
        change_amount: quantity,
        reason: 'Restock',
        timestamp: new Date().toISOString()
    });

    this.persist();
    return product;
  }

  // --- Customer Methods ---
  getCustomers(): Customer[] {
    return this.customers;
  }

  getCustomerById(id: number): Customer | undefined {
    return this.customers.find(c => c.id === id);
  }

  searchCustomers(query: string): Customer[] {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return this.customers.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.phone_number.includes(q)
    );
  }

  createCustomer(customer: Omit<Customer, 'id' | 'current_credit_balance'>): Customer {
    const newId = Math.max(...this.customers.map(c => c.id), 0) + 1;
    const newCustomer = { 
      ...customer, 
      id: newId, 
      current_credit_balance: 0 
    };
    this.customers.push(newCustomer);
    this.persist();
    return newCustomer;
  }

  updateCustomer(customer: Customer): void {
      const idx = this.customers.findIndex(c => c.id === customer.id);
      if (idx !== -1) {
          this.customers[idx] = customer;
          this.persist();
      }
  }

  recordCustomerPayment(customerId: number, amount: number): Customer {
    const customer = this.customers.find(c => c.id === customerId);
    if (!customer) throw new Error("Customer not found");

    customer.current_credit_balance = Math.max(0, customer.current_credit_balance - amount);
    this.persist();
    return customer;
  }

  // --- Supplier & Purchase Methods ---
  getSuppliers(): Supplier[] {
    return this.suppliers;
  }

  createSupplier(supplier: Omit<Supplier, 'id' | 'balance_payable'>): Supplier {
    const newId = Math.max(...this.suppliers.map(s => s.id), 0) + 1;
    const newSupplier = { ...supplier, id: newId, balance_payable: 0 };
    this.suppliers.push(newSupplier);
    this.persist();
    return newSupplier;
  }

  createPurchase(data: {
      supplier_id: number,
      invoice_no: string,
      date: string,
      payment_status: 'Paid' | 'Credit',
      items: { product: Product, quantity: number, buy_price: number }[]
  }): Purchase {
      const supplier = this.suppliers.find(s => s.id === data.supplier_id);
      if (!supplier) throw new Error("Supplier not found");

      const purchaseId = Date.now();
      let totalAmount = 0;
      const purchaseItems: PurchaseItem[] = [];

      // Process Items
      data.items.forEach(item => {
          const lineTotal = item.buy_price * item.quantity;
          totalAmount += lineTotal;

          purchaseItems.push({
              id: Math.random(),
              product_id: item.product.id,
              product_name: item.product.name,
              quantity: item.quantity,
              buy_price: item.buy_price,
              total_amount: lineTotal
          });

          // Update Product Stock & Buy Price
          const product = this.products.find(p => p.id === item.product.id);
          if (product) {
              product.stock_quantity += item.quantity;
              product.buy_price = item.buy_price; // Update to latest cost
              
              // Log Inventory
              this.inventoryLogs.push({
                  id: Date.now() + Math.random(),
                  product_id: product.id,
                  user_id: 1, 
                  change_amount: item.quantity,
                  reason: 'Purchase',
                  timestamp: new Date().toISOString()
              });
          }
      });

      // Handle Payment
      if (data.payment_status === 'Credit') {
          supplier.balance_payable += totalAmount;
      }

      const newPurchase: Purchase = {
          id: purchaseId,
          supplier_id: supplier.id,
          supplier_name: supplier.name,
          invoice_no: data.invoice_no,
          date: data.date,
          total_amount: totalAmount,
          payment_status: data.payment_status,
          items: purchaseItems
      };

      this.purchases.unshift(newPurchase);
      this.persist();
      return newPurchase;
  }

  getPurchaseHistory(): Purchase[] {
      return this.purchases;
  }

  // --- Sales Methods ---
  async createSale(
    customerInfo: { id?: number, name?: string }, 
    items: { product: Product, quantity: number, applied_price: number }[], 
    paymentStatus: 'Paid' | 'Credit' | 'Partial' = 'Paid',
    amountPaid: number = 0
  ): Promise<Sale> {
    
    // Step 1: Resolve Customer
    let customer: Customer | undefined;
    if (customerInfo.id) {
      customer = this.customers.find(c => c.id === customerInfo.id);
    } else if (customerInfo.name) {
      customer = this.customers.find(c => c.name.toLowerCase() === customerInfo.name?.toLowerCase());
    }

    if (!customer) {
      customer = this.customers.find(c => c.id === 1)!;
    }

    // Step 2: Stock Validation
    for (const item of items) {
      const currentProduct = this.products.find(p => p.id === item.product.id);
      if (!currentProduct) throw new Error(`Product ${item.product.name} not found`);
      
      if (currentProduct.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${currentProduct.name}. Available: ${currentProduct.stock_quantity}`);
      }
    }

    // Step 3: Processing
    const saleId = Date.now();
    let saleTotal = 0;
    let saleTotalCGST = 0;
    let saleTotalSGST = 0;
    const newSaleItems: SaleItem[] = [];

    items.forEach(item => {
      const product = this.products.find(p => p.id === item.product.id)!;
      
      const unitPrice = item.applied_price; // Use the actual price charged (Retail or Wholesale)
      const lineTotalInclusive = unitPrice * item.quantity;
      
      const baseAmount = lineTotalInclusive / (1 + product.gst_rate / 100);
      const totalGstAmount = lineTotalInclusive - baseAmount;
      const cgstAmount = totalGstAmount / 2;
      const sgstAmount = totalGstAmount / 2;

      saleTotal += lineTotalInclusive;
      saleTotalCGST += cgstAmount;
      saleTotalSGST += sgstAmount;

      newSaleItems.push({
        id: Math.random(),
        sale_id: saleId,
        product_id: product.id,
        product_name: product.name,
        hsn_code: product.hsn_code,
        quantity: item.quantity,
        returned_quantity: 0,
        buy_price: product.buy_price, 
        price_at_sale: unitPrice,
        taxable_amount: baseAmount,
        gst_rate: product.gst_rate,
        cgst_amount: cgstAmount,
        sgst_amount: sgstAmount,
        total_amount: lineTotalInclusive
      });

      // Deduct Stock
      product.stock_quantity -= item.quantity;

      // Inventory Log
      this.inventoryLogs.push({
        id: Date.now() + Math.random(),
        product_id: product.id,
        user_id: 1, 
        change_amount: -item.quantity,
        reason: 'Sale',
        timestamp: new Date().toISOString()
      });
    });

    // Step 4: Handle Payment & Credit Balance
    let balanceDue = 0;
    if (paymentStatus === 'Paid') {
        balanceDue = 0;
    } else if (paymentStatus === 'Credit') {
        balanceDue = saleTotal;
    } else if (paymentStatus === 'Partial') {
        balanceDue = saleTotal - amountPaid;
    }

    if (balanceDue > 0) {
        customer.current_credit_balance += balanceDue;
    }

    const newSale: Sale = {
      id: saleId,
      customer_id: customer.id,
      customer_name: customer.name,
      date: new Date().toISOString(),
      total_amount: saleTotal,
      gst_total: saleTotalCGST + saleTotalSGST,
      cgst_total: saleTotalCGST,
      sgst_total: saleTotalSGST,
      payment_status: paymentStatus,
      balance_due: balanceDue,
      items: newSaleItems
    };

    this.sales.unshift(newSale);
    this.saleItems.push(...newSaleItems);
    this.persist();

    return newSale;
  }

  getSales(): Sale[] {
    // Hydrate items
    return this.sales.map(s => ({
        ...s,
        items: this.saleItems.filter(si => si.sale_id === s.id)
    }));
  }

  getSalesByCustomerId(customerId: number): Sale[] {
    return this.getSales()
      .filter(s => s.customer_id === customerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // --- RETURN LOGIC ---
  processSalesReturn(saleId: number, saleItemId: number, returnQty: number): void {
      const sale = this.sales.find(s => s.id === saleId);
      const saleItem = this.saleItems.find(si => si.id === saleItemId);
      if (!sale || !saleItem) throw new Error("Sale or Item not found");

      if (returnQty <= 0 || (saleItem.returned_quantity || 0) + returnQty > saleItem.quantity) {
          throw new Error("Invalid return quantity");
      }

      // 1. Update Sale Item Return Count
      saleItem.returned_quantity = (saleItem.returned_quantity || 0) + returnQty;

      // 2. Increase Product Stock
      const product = this.products.find(p => p.id === saleItem.product_id);
      if (product) {
          product.stock_quantity += returnQty;
          
          // 3. Log Inventory Change
          this.inventoryLogs.push({
            id: Date.now(),
            product_id: product.id,
            user_id: 1, 
            change_amount: returnQty,
            reason: 'Return',
            timestamp: new Date().toISOString()
          });
      }

      // 4. Financial Adjustment
      const refundAmount = saleItem.price_at_sale * returnQty;
      
      // If Customer owes money (Balance Due > 0), reduce that first.
      if (sale.balance_due > 0) {
          const deduction = Math.min(sale.balance_due, refundAmount);
          sale.balance_due -= deduction;
          
          const customer = this.customers.find(c => c.id === sale.customer_id);
          if (customer) {
              customer.current_credit_balance = Math.max(0, customer.current_credit_balance - deduction);
          }
      } 

      this.persist();
  }
  
  // --- QUOTATION LOGIC ---
  createQuotation(data: { customer_id: number, items: CartItem[] }): Quotation {
      const customer = this.getCustomerById(data.customer_id) || this.customers[0];
      const total = data.items.reduce((sum, item) => sum + (item.applied_price * item.cartQuantity), 0);
      
      const newQuote: Quotation = {
          id: Date.now(),
          customer_id: customer.id,
          customer_name: customer.name,
          date: new Date().toISOString(),
          items: data.items,
          total_amount: total,
          status: 'Open'
      };
      
      this.quotations.unshift(newQuote);
      this.persist();
      return newQuote;
  }

  getQuotations(): Quotation[] {
      return this.quotations;
  }

  deleteQuotation(id: number) {
      this.quotations = this.quotations.filter(q => q.id !== id);
      this.persist();
  }
  
  getCategories(): Category[] { return INITIAL_CATEGORIES; }
  getBrands(): Brand[] { return INITIAL_BRANDS; }

  getInventoryLogs(): InventoryLog[] {
      return this.inventoryLogs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
}

export const db = new MockDB();
