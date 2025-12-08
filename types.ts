
// Enum for User Roles
export enum UserRole {
  SUPER_ADMIN = 'super_admin', // Owner: Can manage users, see everything
  ADMIN = 'admin',             // Manager: Can see financials, stock, but maybe not manage super users
  STAFF = 'staff',             // Counter: POS, Customers, Inventory (No Cost Price)
}

// 1. Users
export interface User {
  id: number;
  username: string;
  password?: string; // For mock auth
  role: UserRole;
  full_name: string;
  last_login?: string;
}

// 2. Categories
export interface Category {
  id: number;
  name: string;
  description?: string;
}

// 3. Brands
export interface Brand {
  id: number;
  name: string;
  description?: string;
}

// 4. Products
export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  hsn_code: string;
  buy_price: number;
  sell_price: number;      // Retail Price
  wholesale_price: number; // Contractor/Trade Price
  stock_quantity: number;
  unit_type: 'pcs' | 'kg' | 'ltr' | 'box' | 'meter' | 'bag' | 'bucket' | 'pkt';
  low_stock_threshold: number;
  search_tags: string; // Comma separated tags for local slang
  category_id: number;
  brand_id: number;
  gst_rate: number; // Percentage (e.g., 18)
  is_quick_key?: boolean; // If true, shows in POS Quick Tab
}

// 5. Customers
export interface Customer {
  id: number;
  name: string;
  phone_number: string;
  gstin?: string;
  address?: string;
  current_credit_balance: number; // For credit sales (Khata)
  customer_type: 'Retail' | 'Wholesale'; // Determines pricing tier
}

// 6. Inventory Logs
export interface InventoryLog {
  id: number;
  product_id: number;
  user_id: number;
  change_amount: number; // Positive for restock, negative for sale/adjustment
  reason: 'Sale' | 'Restock' | 'Adjustment' | 'Damage' | 'Return' | 'Purchase';
  timestamp: string; // ISO String
}

// 7. Sales
export interface Sale {
  id: number;
  customer_id: number; // Foreign Key
  customer_name: string; // Denormalized for display or snapshot
  date: string; // ISO String
  total_amount: number; // Final payable amount
  gst_total: number;
  cgst_total: number;
  sgst_total: number;
  payment_status: 'Paid' | 'Credit' | 'Partial';
  balance_due: number;
  items?: SaleItem[]; // Hydrated for UI convenience
  is_returned?: boolean; // Flag if fully returned
  discount_amount?: number; // Global discount applied
}

// 8. Sale Items
export interface SaleItem {
  id: number;
  sale_id: number;
  product_id: number;
  product_name: string; // Snapshot
  hsn_code: string;     // Snapshot
  quantity: number;
  
  // Return Logic
  returned_quantity?: number; // How many of this line item were returned

  // Financials
  buy_price: number; // Cost Price at time of sale (For Profit Calc)
  price_at_sale: number; // Unit Price (Inclusive)
  taxable_amount: number; // Total Taxable Value (Excl Tax) for this line
  gst_rate: number;
  cgst_amount: number;
  sgst_amount: number;
  total_amount: number; // Inclusive Total
}

// 9. Suppliers
export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  gstin?: string;
  address?: string;
  balance_payable: number; // Amount we owe them
}

// 10. Purchases (Inward Stock)
export interface Purchase {
  id: number;
  supplier_id: number;
  supplier_name: string;
  invoice_no: string; // Supplier's Invoice Number
  date: string;
  total_amount: number;
  payment_status: 'Paid' | 'Credit';
  items: PurchaseItem[];
}

export interface PurchaseItem {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  buy_price: number; // Cost Price at time of purchase
  total_amount: number;
}


// Cart Item for POS (UI specific)
export interface CartItem extends Product {
  cartQuantity: number;
  applied_price: number; // Actual price being charged (Retail or Wholesale)
}

// Held/Parked Cart
export interface HeldCart {
  id: number;
  customer: Customer | null;
  items: CartItem[];
  timestamp: string;
  note: string; // e.g. "Gone to ATM" or "Plumber Raju"
}

// Quotations / Estimates
export type QuotationStatus = 'Open' | 'Converted' | 'Expired';

export interface Quotation {
  id: number;
  customer_id: number;
  customer_name: string;
  date: string; // ISO String
  items: CartItem[]; // Snapshot of items at that time
  total_amount: number;
  status: QuotationStatus;
}

// App Settings
export interface AppSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storeGstin: string;
  defaultGstRate: number;
}
