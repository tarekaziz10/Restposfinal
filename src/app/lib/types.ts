import type { LucideIcon } from 'lucide-react';

export interface Category {
  id: string;
  name: string;
  icon: LucideIcon;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  image: string;
}

export interface CartItem {
  menuItemId: string;
  quantity: number;
  notes: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'Cash' | 'Mobile Banking' | null;
  status: 'Paid' | 'Unpaid';
  timestamp: string;
  tableId: number | null;
}

export interface Settings {
  restaurantName: string;
  logo: string;
  orderNumberFormat: string;
}
