import { format, isToday, isThisMonth, isThisYear, parseISO, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { vi } from 'date-fns/locale';

export interface ProductItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
  image?: string; // Base64 image string
}

export interface ImportOrder {
  id: string;
  date: string;
  items: ProductItem[];
  totalAmount: number;
  totalQuantity: number;
  note: string;
  createdAt: string;
}

export interface User {
  username: string;
  isAuthenticated: boolean;
}

const STORAGE_KEY = 'shop_import_orders';
const USER_KEY = 'shop_user';

export const storage = {
  getOrders: (): ImportOrder[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveOrder: (order: ImportOrder) => {
    const orders = storage.getOrders();
    orders.unshift(order);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  },
  deleteOrder: (id: string) => {
    const orders = storage.getOrders().filter(o => o.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  },
  getUser: (): User | null => {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  },
  setUser: (user: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  logout: () => {
    localStorage.removeItem(USER_KEY);
  },
  getStats: () => {
    const orders = storage.getOrders();
    const today = orders.filter(o => isToday(parseISO(o.date))).reduce((sum, o) => sum + o.totalAmount, 0);
    const month = orders.filter(o => isThisMonth(parseISO(o.date))).reduce((sum, o) => sum + o.totalAmount, 0);
    const year = orders.filter(o => isThisYear(parseISO(o.date))).reduce((sum, o) => sum + o.totalAmount, 0);
    
    return { today, month, year };
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

export const formatDate = (dateStr: string) => {
  return format(parseISO(dateStr), 'dd/MM/yyyy HH:mm', { locale: vi });
};
