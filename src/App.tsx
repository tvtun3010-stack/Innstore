import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  LogOut, 
  Package, 
  TrendingUp, 
  Calendar,
  ChevronRight,
  Trash2,
  Search,
  Filter,
  X,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { format, parseISO, subDays, startOfDay } from 'date-fns';
import { storage, ImportOrder, ProductItem, formatCurrency, formatDate } from './lib/storage';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState(storage.getUser());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'import' | 'history'>('dashboard');
  const [orders, setOrders] = useState<ImportOrder[]>([]);
  const [stats, setStats] = useState({ today: 0, month: 0, year: 0 });
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [selectedOrder, setSelectedOrder] = useState<ImportOrder | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  const refreshData = () => {
    const allOrders = storage.getOrders();
    setOrders(allOrders);
    setStats(storage.getStats());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (loginData.username.toLowerCase() === 'inn store' && loginData.password === '123456') {
      const newUser = { username: loginData.username, isAuthenticated: true };
      storage.setUser(newUser);
      setUser(newUser);
    } else {
      setLoginError('Sai tên đăng nhập hoặc mật khẩu!');
    }
  };

  const handleLogout = () => {
    storage.logout();
    setUser(null);
  };

  const handleClearAllHistory = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Xóa toàn bộ lịch sử',
      message: 'CẢNH BÁO: Bạn có chắc chắn muốn xóa TOÀN BỘ lịch sử nhập hàng? Hành động này không thể hoàn tác.',
      onConfirm: () => {
        localStorage.removeItem('shop_import_orders');
        refreshData();
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100"
        >
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
              <Package className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Đăng nhập hệ thống</h1>
            <p className="text-gray-500 mt-2">Quản lý nhập hàng Ínn store</p>
            <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-xs text-blue-600 font-medium">Tài khoản: <span className="font-bold">inn store</span></p>
              <p className="text-xs text-blue-600 font-medium">Mật khẩu: <span className="font-bold">123456</span></p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl font-medium text-center">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Nhập tên đăng nhập..."
                value={loginData.username}
                onChange={e => setLoginData({ ...loginData, username: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Nhập mật khẩu..."
                value={loginData.password}
                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 mt-4"
            >
              Đăng nhập
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 p-6 flex flex-col hidden md:flex">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Package className="text-white" size={20} />
          </div>
          <span className="font-bold text-lg text-gray-900">Ínn store</span>
        </div>

        <nav className="space-y-2 flex-1">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Tổng quan" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={PlusCircle} 
            label="Nhập hàng mới" 
            active={activeTab === 'import'} 
            onClick={() => setActiveTab('import')} 
          />
          <SidebarItem 
            icon={History} 
            label="Lịch sử nhập" 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
          />
        </nav>

        <div className="pt-6 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {user.username[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 truncate">{user.username}</p>
              <p className="text-xs text-gray-500">Quản trị viên</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all font-medium"
          >
            <LogOut size={20} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-h-screen">
        <div className="max-w-5xl mx-auto">
          {/* Mobile Header */}
          <div className="md:hidden flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Package className="text-blue-600" size={24} />
              <span className="font-bold text-lg">Ínn store</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-red-500">
              <LogOut size={20} />
            </button>
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <header>
                  <h2 className="text-2xl font-bold text-gray-900">Tổng quan tài chính</h2>
                  <p className="text-gray-500">Theo dõi dòng tiền nhập hàng của bạn</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    label="Hôm nay" 
                    value={formatCurrency(stats.today)} 
                    icon={Calendar} 
                    color="bg-blue-500" 
                  />
                  <StatCard 
                    label="Tháng này" 
                    value={formatCurrency(stats.month)} 
                    icon={TrendingUp} 
                    color="bg-emerald-500" 
                  />
                  <StatCard 
                    label="Năm nay" 
                    value={formatCurrency(stats.year)} 
                    icon={Package} 
                    color="bg-violet-500" 
                  />
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-6">Biểu đồ nhập hàng (7 ngày gần nhất)</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getLast7DaysData(orders)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                          tickFormatter={(value) => `${value / 1000000}M`}
                        />
                        <Tooltip 
                          cursor={{ fill: '#f9fafb' }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                          formatter={(value: number) => [formatCurrency(value), 'Tổng chi']}
                        />
                        <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                          {getLast7DaysData(orders).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 6 ? '#2563eb' : '#93c5fd'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-900">Đơn nhập gần đây</h3>
                    <div className="flex gap-4">
                      <button 
                        onClick={handleClearAllHistory}
                        className="text-red-500 text-sm font-medium hover:underline flex items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Xóa tất cả
                      </button>
                      <button 
                        onClick={() => setActiveTab('history')}
                        className="text-blue-600 text-sm font-medium hover:underline"
                      >
                        Xem tất cả
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {orders.slice(0, 3).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-all cursor-pointer" onClick={() => { setSelectedOrder(order); setActiveTab('history'); }}>
                        <div className="flex items-center gap-4">
                          <div className="bg-white p-2 rounded-xl shadow-sm">
                            <Calendar size={20} className="text-gray-400" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{formatDate(order.date)}</p>
                            <p className="text-xs text-gray-500">{order.totalQuantity} sản phẩm</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600">{formatCurrency(order.totalAmount)}</p>
                          <p className="text-xs text-gray-400">#{order.id.slice(0, 6)}</p>
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <div className="text-center py-10 text-gray-400">
                        Chưa có đơn nhập hàng nào.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'import' && (
              <motion.div
                key="import"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <ImportForm onSave={() => { setActiveTab('history'); refreshData(); }} />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <ImportHistory 
                  orders={orders} 
                  onDelete={refreshData} 
                  onClearAll={handleClearAllHistory}
                  initialSelected={selectedOrder}
                  onClearSelected={() => setSelectedOrder(null)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50">
        <button onClick={() => setActiveTab('dashboard')} className={`p-2 rounded-xl ${activeTab === 'dashboard' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <LayoutDashboard size={24} />
        </button>
        <button onClick={() => setActiveTab('import')} className={`p-2 rounded-xl ${activeTab === 'import' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <PlusCircle size={24} />
        </button>
        <button onClick={() => setActiveTab('history')} className={`p-2 rounded-xl ${activeTab === 'history' ? 'text-blue-600 bg-blue-50' : 'text-gray-400'}`}>
          <History size={24} />
        </button>
      </div>

      {/* Custom Confirm Modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{confirmModal.title}</h3>
              <p className="text-gray-500 mb-6">{confirmModal.message}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 px-4 py-3 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-all"
                >
                  Hủy
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className="flex-1 px-4 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Xác nhận xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components ---

function ImportForm({ onSave }: { onSave: () => void }) {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [note, setNote] = useState('');
  const [items, setItems] = useState<ProductItem[]>([
    { id: Math.random().toString(36).substr(2, 9), name: '', quantity: 1, price: 0, total: 0 }
  ]);

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(36).substr(2, 9), name: '', quantity: 1, price: 0, total: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof ProductItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'price') {
          updated.total = updated.quantity * updated.price;
        }
        return updated;
      }
      return item;
    }));
  };

  const handleImageUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateItem(id, 'image', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const totalAmount = items.reduce((sum, i) => sum + i.total, 0);
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order: ImportOrder = {
      id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      date,
      items: items.filter(i => i.name.trim() !== ''),
      totalAmount,
      totalQuantity,
      note,
      createdAt: new Date().toISOString()
    };
    storage.saveOrder(order);
    onSave();
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-bold text-gray-900">Tạo đơn nhập hàng</h2>
        <p className="text-gray-500">Nhập thông tin sản phẩm và chi phí</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">Ngày nhập hàng</label>
            <input
              type="datetime-local"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú đơn hàng</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none h-[50px] resize-none"
              placeholder="VD: Nhập hàng Quảng Châu, hàng lỗi..."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Danh sách sản phẩm</h3>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 text-blue-600 text-sm font-bold hover:bg-blue-50 px-3 py-2 rounded-lg transition-all"
            >
              <PlusCircle size={18} />
              Thêm dòng
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-4">
                <div className="grid grid-cols-12 gap-3 items-end">
                  <div className="col-span-12 md:col-span-5">
                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Tên / Mã sản phẩm</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: Áo thun Basic XL"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.name}
                      onChange={e => updateItem(item.id, 'name', e.target.value)}
                    />
                  </div>
                  <div className="col-span-4 md:col-span-2">
                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Số lượng</label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.quantity}
                      onChange={e => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-8 md:col-span-3">
                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Đơn giá (VNĐ)</label>
                    <input
                      type="number"
                      min="0"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      value={item.price}
                      onChange={e => updateItem(item.id, 'price', parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-10 md:col-span-1 text-right hidden md:block">
                     <p className="text-xs font-bold text-gray-400 mb-1 uppercase">Thành tiền</p>
                     <p className="font-bold text-gray-900 py-2">{formatCurrency(item.total)}</p>
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2 border-t border-gray-200/50">
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      onChange={(e) => handleImageUpload(item.id, e)}
                    />
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-500 group-hover:bg-blue-50 group-hover:border-blue-200 group-hover:text-blue-600 transition-all text-xs font-bold">
                      <Camera size={14} />
                      {item.image ? 'Đổi ảnh' : 'Thêm ảnh'}
                    </div>
                  </div>
                  {item.image && (
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                      <img src={item.image} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => updateItem(item.id, 'image', undefined)}
                        className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-8">
            <div>
              <p className="text-sm text-gray-500">Tổng số lượng</p>
              <p className="text-2xl font-bold text-gray-900">{totalQuantity}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Tổng tiền thanh toán</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalAmount)}</p>
            </div>
          </div>
          <button
            type="submit"
            className="w-full md:w-auto bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            Xác nhận nhập hàng
          </button>
        </div>
      </form>
    </div>
  );
}

function ImportHistory({ orders, onDelete, onClearAll, initialSelected, onClearSelected }: { orders: ImportOrder[], onDelete: () => void, onClearAll: () => void, initialSelected: ImportOrder | null, onClearSelected: () => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<ImportOrder | null>(initialSelected);
  const [localConfirm, setLocalConfirm] = useState<{ isOpen: boolean, id: string } | null>(null);

  useEffect(() => {
    if (initialSelected) {
      setSelectedOrder(initialSelected);
    }
  }, [initialSelected]);

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.note.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.items.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLocalConfirm({ isOpen: true, id });
  };

  const confirmDelete = () => {
    if (localConfirm) {
      storage.deleteOrder(localConfirm.id);
      onDelete();
      setLocalConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Local Confirm Modal for Single Delete */}
      <AnimatePresence>
        {localConfirm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLocalConfirm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Xác nhận xóa</h3>
              <p className="text-gray-500 mb-6">Bạn có chắc chắn muốn xóa đơn nhập này không?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setLocalConfirm(null)}
                  className="flex-1 px-4 py-3 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-all"
                >
                  Hủy
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Xóa ngay
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Lịch sử nhập hàng</h2>
          <p className="text-gray-500">Tra cứu và quản lý các đơn hàng đã nhập</p>
        </div>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm mã đơn, sản phẩm..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          {orders.length > 0 && (
            <button
              onClick={onClearAll}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-bold text-sm"
            >
              <Trash2 size={16} />
              Xóa tất cả
            </button>
          )}
        </div>
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Mã đơn</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Ngày nhập</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Số lượng</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Tổng tiền</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Ghi chú</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.map(order => (
                <tr 
                  key={order.id} 
                  className="hover:bg-blue-50/30 transition-all cursor-pointer group"
                  onClick={() => setSelectedOrder(order)}
                >
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm font-bold text-gray-900">#{order.id.slice(0, 8)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900 font-medium">{formatDate(order.date)}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-lg text-xs font-bold">
                      {order.totalQuantity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-blue-600">{formatCurrency(order.totalAmount)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-500 truncate max-w-[150px]">{order.note || '-'}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => handleDelete(order.id, e)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Xóa đơn này"
                      >
                        <Trash2 size={18} />
                      </button>
                      <ChevronRight size={18} className="text-gray-300" />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-400">
                    Không tìm thấy đơn nhập hàng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setSelectedOrder(null); onClearSelected(); }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Chi tiết đơn nhập</h3>
                  <p className="text-sm text-gray-500 font-mono">#{selectedOrder.id}</p>
                </div>
                <button 
                  onClick={() => { setSelectedOrder(null); onClearSelected(); }}
                  className="p-2 hover:bg-gray-200 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Ngày nhập</p>
                    <p className="font-bold text-gray-900">{formatDate(selectedOrder.date)}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Tổng tiền</p>
                    <p className="font-bold text-blue-600 text-lg">{formatCurrency(selectedOrder.totalAmount)}</p>
                  </div>
                </div>

                {selectedOrder.note && (
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                    <p className="text-xs font-bold text-blue-400 uppercase mb-1">Ghi chú</p>
                    <p className="text-blue-900">{selectedOrder.note}</p>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-gray-900 mb-3">Danh sách sản phẩm ({selectedOrder.items.length})</h4>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 bg-white shadow-sm">
                        {item.image ? (
                          <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 flex-shrink-0">
                            <ImageIcon size={24} />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-bold text-gray-900">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.quantity} x {formatCurrency(item.price)}</p>
                        </div>
                        <p className="font-bold text-gray-900">{formatCurrency(item.total)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <button 
                  onClick={(e) => {
                    handleDelete(selectedOrder.id, e as any);
                    setSelectedOrder(null);
                    onClearSelected();
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-bold transition-all"
                >
                  <Trash2 size={18} />
                  Xóa đơn này
                </button>
                <button 
                  onClick={() => { setSelectedOrder(null); onClearSelected(); }}
                  className="px-6 py-2 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helpers ---

function getLast7DaysData(orders: ImportOrder[]) {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, 'dd/MM');
    const amount = orders
      .filter(o => format(parseISO(o.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'))
      .reduce((sum, o) => sum + o.totalAmount, 0);
    
    data.push({ name: dateStr, amount });
  }
  return data;
}
