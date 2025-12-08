// Enum for User Roles
export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
}

// 1. Users
export interface User {
  id: number;
  username: string;
  role: UserRole;
  full_name: string;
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
}

// 4. Products
export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  hsn_code: string;
  buy_price: number;
  sell_price: number;
  stock_quantity: number;
  unit_type: 'pcs' | 'kg' | 'ltr' | 'box' | 'meter';
  low_stock_threshold: number;
  search_tags: string; // Comma separated tags for local slang
  category_id: number;
  brand_id: number;
  gst_rate: number; // Percentage (e.g., 18)
}

// 5. Customers
export interface Customer {
  id: number;
  name: string;
  phone_number: string;
  gstin?: string;
  address?: string;
  current_credit_balance: number; // For credit sales (Khata)
}

// 6. Inventory Logs
export interface InventoryLog {
  id: number;
  product_id: number;
  user_id: number;
  change_amount: number; // Positive for restock, negative for sale/adjustment
  reason: 'Sale' | 'Restock' | 'Adjustment' | 'Damage';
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
}

// 8. Sale Items
export interface SaleItem {
  id: number;
  sale_id: number;
  product_id: number;
  // Product details snapshot for invoice
  product_name?: string; 
  hsn_code?: string;
  
  quantity: number;
  
  // Financials
  price_at_sale: number; // Unit Price (Inclusive)
  taxable_amount: number; // Total Taxable Value (Excl Tax) for this line
  gst_rate: number;
  cgst_amount: number;
  sgst_amount: number;
  total_amount: number; // Inclusive Total
}

// Cart Item for POS (UI specific)
export interface CartItem extends Product {
  cartQuantity: number;
}