'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Store, LogOut, Plus, Edit2, Trash2, Save, X, Package, ShoppingCart, TrendingUp, Receipt, DollarSign, BarChart3, ToggleLeft, ToggleRight, Bell, Check, CheckCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Types
interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  stock: number;
  category: 'MAKANAN' | 'MINUMAN';
  active: boolean;
  createdAt: Date;
}

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  topProducts: { name: string; quantity: number; revenue: number }[];
  breakdown: { date: string; orders: number; revenue: number }[];
  period: string;
}

interface Notification {
  id: string;
  type: 'new_order' | 'low_stock' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  orderId?: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    description: '',
    imageFile: null as File | null,
    imagePreview: '',
    stock: '',
    category: 'MAKANAN' as 'MAKANAN' | 'MINUMAN',
  });

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsPeriod, setAnalyticsPeriod] = useState('today');

  // Notification states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const notificationSoundRef = useRef<HTMLAudioElement | null>(null);

  // Fetch analytics data
  const fetchAnalytics = async (period: string = 'today') => {
    try {
      const response = await fetch(`/api/analytics?period=${period}`);
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    // Check authentication on mount
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/login');
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated) {
            setIsAuthenticated(true);
            fetchProducts();
          } else {
            setIsAuthenticated(false);
          }
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  // Fetch analytics when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics(analyticsPeriod);
    }
  }, [isAuthenticated, analyticsPeriod]);

  // Fetch notifications when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated]);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  // WebSocket connection for real-time notifications
  useEffect(() => {
    if (!isAuthenticated) return;

    // Initialize notification sound
    if (!notificationSoundRef.current) {
      const audio = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU');
      audio.volume = 0.5;
      notificationSoundRef.current = audio;
    }

    // WebSocket connection would go here when socket server is set up
    // For now, we'll poll for notifications every 30 seconds
    const pollInterval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => {
      clearInterval(pollInterval);
    };
  }, [isAuthenticated]);

  // Fetch notifications function
  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notif) =>
            notif.id === notificationId ? { ...notif, read: true } : notif
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    if (notificationSoundRef.current) {
      notificationSoundRef.current.currentTime = 0;
      notificationSoundRef.current.play().catch((err) => {
        console.log('Audio play failed:', err);
      });
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.orderId) {
      window.location.href = `/admin/orders`;
    }
    setShowNotifications(false);
  };

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });

      if (response.ok) {
        setIsAuthenticated(true);
      } else {
        const data = await response.json();
        alert(data.error || 'Login gagal');
      }
    } catch (error) {
      console.error('Error during login:', error);
      alert('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setIsAuthenticated(false);
      setLoginForm({ username: '', password: '' });
      // Redirect to login page
      window.location.href = '/admin/login';
    }
  };

  // Handle Create/Update Product with file upload
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = productForm.imagePreview;

      // Upload image if a new file is selected
      if (productForm.imageFile) {
        const formData = new FormData();
        formData.append('file', productForm.imageFile);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json();
          throw new Error(errorData.error || 'Gagal mengupload gambar');
        }

        const uploadData = await uploadResponse.json();
        imageUrl = uploadData.url;
      }

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productForm.name,
          price: Number(productForm.price),
          description: productForm.description,
          image: imageUrl,
          stock: Number(productForm.stock),
          category: productForm.category,
        }),
      });

      if (response.ok) {
        alert(editingProduct ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
        setIsDialogOpen(false);
        setEditingProduct(null);
        resetProductForm();
        fetchProducts();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal menyimpan produk');
      }
    } catch (error) {
      console.error('Error saving product:', error);
      alert((error as Error).message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete Product
  const handleDeleteProduct = async (id: string) => {
    console.log('Deleting product with ID:', id, 'Type:', typeof id);
    
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });

      console.log('Delete response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Delete result:', result);
        alert('Produk berhasil dihapus!');
        fetchProducts();
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Delete failed:', errorData);
        alert(`Gagal menghapus produk: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(`Terjadi kesalahan: ${(error as Error).message || 'Coba lagi.'}`);
    }
  };

  // Handle Toggle Active Status
  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentStatus }),
      });

      if (response.ok) {
        fetchProducts();
      } else {
        alert('Gagal mengubah status produk');
      }
    } catch (error) {
      console.error('Error toggling product status:', error);
      alert('Terjadi kesalahan. Coba lagi.');
    }
  };

  // Reset Form
  const resetProductForm = () => {
    setProductForm({
      name: '',
      price: '',
      description: '',
      imageFile: null,
      imagePreview: '',
      stock: '',
      category: 'MAKANAN',
    });
  };

  // Open Dialog for Edit
  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      description: product.description,
      imageFile: null,
      imagePreview: product.image,
      stock: product.stock.toString(),
      category: product.category,
    });
    setIsDialogOpen(true);
  };

  // Stats
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockProducts = products.filter((p) => p.stock < 10).length;
  const foodProducts = products.filter((p) => p.category === 'MAKANAN').length;
  const drinkProducts = products.filter((p) => p.category === 'MINUMAN').length;

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-orange-200 shadow-2xl">
          <CardHeader className="text-center pb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Store className="w-12 h-12 text-orange-500" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                CemalCemil
              </h1>
            </div>
            <CardTitle className="text-2xl text-gray-800">Login Admin</CardTitle>
            <p className="text-gray-600">Masuk untuk mengelola produk</p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <Input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, username: e.target.value })
                  }
                  placeholder="Masukkan username"
                  required
                  className="border-2 border-orange-200 focus:border-orange-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <Input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, password: e.target.value })
                  }
                  placeholder="Masukkan password"
                  required
                  className="border-2 border-orange-200 focus:border-orange-400"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 text-lg"
              >
                {loading ? 'Memproses...' : 'Masuk'}
              </Button>

              <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                <p className="text-sm text-gray-600 font-medium mb-2">Demo Credentials:</p>
                <p className="text-sm text-gray-700">Username: <code className="bg-orange-100 px-2 py-1 rounded">admin</code></p>
                <p className="text-sm text-gray-700">Password: <code className="bg-orange-100 px-2 py-1 rounded">admin123</code></p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-orange-500" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  CemalCemil
                </h1>
                <p className="text-sm text-gray-600">Admin Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Notification Bell */}
              <div className="relative" ref={notificationRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative hover:bg-orange-100"
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                  }}
                >
                  <Bell className="w-5 h-5 text-orange-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border-2 border-orange-200 z-50 max-h-96 overflow-hidden">
                    <div className="p-4 border-b border-orange-200 flex items-center justify-between bg-gradient-to-r from-orange-50 to-red-50">
                      <h3 className="font-bold text-gray-800">Notifikasi</h3>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={markAllAsRead}
                          className="text-orange-600 hover:text-orange-700 text-xs"
                        >
                          <CheckCheck className="w-3 h-3 mr-1" />
                          Tandai semua
                        </Button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                          <p>Tidak ada notifikasi</p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`p-4 border-b border-orange-100 cursor-pointer hover:bg-orange-50 transition-colors ${
                              !notification.read ? 'bg-orange-50' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {!notification.read ? (
                                  <div className="w-2 h-2 bg-orange-500 rounded-full" />
                                ) : (
                                  <Check className="w-4 h-4 text-gray-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-semibold text-sm ${
                                  !notification.read ? 'text-gray-900' : 'text-gray-600'
                                }`}>
                                  {notification.title}
                                </p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-2">
                                  {new Date(notification.createdAt).toLocaleString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <a
                href="/"
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Lihat Website
              </a>
              <Link href="/admin/payment-settings">
                <Button
                  variant="outline"
                  className="border-2 border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Pengaturan Pembayaran
                </Button>
              </Link>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="border-2 border-red-200 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Sales Statistics */}
      {isAuthenticated && analytics && (
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Total Revenue Card */}
            <Card className="border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800">📊 Total Pendapatan</h3>
                  <Select value={analyticsPeriod} onValueChange={setAnalyticsPeriod}>
                    <SelectTrigger className="w-32 border-2 border-emerald-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Hari Ini</SelectItem>
                      <SelectItem value="week">7 Hari</SelectItem>
                      <SelectItem value="month">30 Hari</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-4xl font-bold text-emerald-600">
                  Rp {analytics.totalRevenue.toLocaleString('id-ID')}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  {analytics.totalOrders} pesanan selesai
                </p>
              </CardContent>
            </Card>

            {/* Top Products Card */}
            <Card className="border-2 border-purple-200 bg-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">🏆 Produk Terlaris</h3>
                <div className="space-y-3">
                  {analytics.topProducts.length > 0 ? (
                    analytics.topProducts.map((product, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{product.name}</p>
                          <p className="text-xs text-gray-600">{product.quantity} terjual</p>
                        </div>
                        <p className="font-bold text-purple-600">
                          Rp {product.revenue.toLocaleString('id-ID')}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-4">Belum ada data penjualan</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Sales Chart Card */}
            <Card className="border-2 border-blue-200 bg-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">📈 Grafik Penjualan</h3>
                <div className="space-y-2">
                  {analytics.breakdown.slice(-7).map((item, index) => {
                    const maxRevenue = Math.max(...analytics.breakdown.map(d => d.revenue), 1);
                    const height = (item.revenue / maxRevenue) * 100;
                    return (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 w-12">{item.date}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(height, item.orders > 0 ? 5 : 0)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-700 w-20 text-right">
                          Rp {(item.revenue / 1000).toFixed(0)}k
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="border-2 border-orange-200 bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Produk</p>
                  <p className="text-3xl font-bold text-orange-600 mt-1">{totalProducts}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Package className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200 bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Stok</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">{totalStock}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-yellow-200 bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Stok Menipis</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-1">{lowStockProducts}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Package className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Makanan</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">{foodProducts}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Store className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-red-200 bg-white cursor-pointer hover:shadow-lg transition-shadow">
            <Link href="/admin/orders">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Kelola Pesanan</p>
                    <p className="text-xl font-bold text-red-600 mt-1">Lihat Semua</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <Receipt className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* Products Management */}
        <Card className="border-2 border-orange-200 bg-white">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="text-2xl font-bold text-gray-800">
                Manajemen Produk
              </CardTitle>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingProduct(null);
                      resetProductForm();
                    }}
                    className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Tambah Produk
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">
                      {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
                    </DialogTitle>
                  </DialogHeader>

                  <form onSubmit={handleProductSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nama Produk *
                      </label>
                      <Input
                        type="text"
                        value={productForm.name}
                        onChange={(e) =>
                          setProductForm({ ...productForm, name: e.target.value })
                        }
                        placeholder="Contoh: Nasi Goreng Spesial"
                        required
                        className="border-2 border-orange-200"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Harga (Rp) *
                        </label>
                        <Input
                          type="number"
                          value={productForm.price}
                          onChange={(e) =>
                            setProductForm({ ...productForm, price: e.target.value })
                          }
                          placeholder="15000"
                          required
                          min="0"
                          className="border-2 border-orange-200"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stok *
                        </label>
                        <Input
                          type="number"
                          value={productForm.stock}
                          onChange={(e) =>
                            setProductForm({ ...productForm, stock: e.target.value })
                          }
                          placeholder="50"
                          required
                          min="0"
                          className="border-2 border-orange-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Kategori *
                      </label>
                      <Select
                        value={productForm.category}
                        onValueChange={(value: 'MAKANAN' | 'MINUMAN') =>
                          setProductForm({ ...productForm, category: value })
                        }
                      >
                        <SelectTrigger className="border-2 border-orange-200">
                          <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MAKANAN">Makanan</SelectItem>
                          <SelectItem value="MINUMAN">Minuman</SelectItem>
                          <SelectItem value="SNACK">Snack</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gambar Produk *
                      </label>
                      <div className="space-y-3">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setProductForm({
                                  ...productForm,
                                  imageFile: file,
                                  imagePreview: reader.result as string,
                                });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="border-2 border-orange-200"
                        />
                        {productForm.imagePreview && (
                          <div className="relative w-full h-48 rounded-lg overflow-hidden border-2 border-orange-200">
                            <img
                              src={productForm.imagePreview}
                              alt="Preview"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Deskripsi *
                      </label>
                      <Textarea
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({ ...productForm, description: e.target.value })
                        }
                        placeholder="Deskripsi singkat produk..."
                        required
                        rows={3}
                        className="border-2 border-orange-200"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          resetProductForm();
                        }}
                        className="flex-1"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Batal
                      </Button>
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {loading ? 'Menyimpan...' : 'Simpan'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-orange-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Produk</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Kategori</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Harga</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Stok</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-500">
                        Belum ada produk. Tambahkan produk baru!
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="border-b border-orange-100 hover:bg-orange-50/50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-orange-50 flex-shrink-0">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{product.name}</p>
                              <p className="text-sm text-gray-600 line-clamp-1">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge
                            className={
                              product.category === 'MAKANAN'
                                ? 'bg-orange-500 hover:bg-orange-600'
                                : 'bg-blue-500 hover:bg-blue-600'
                            }
                          >
                            {product.category}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 font-semibold text-orange-600">
                          Rp {product.price.toLocaleString('id-ID')}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`font-semibold ${
                              product.stock < 10 ? 'text-red-600' : 'text-gray-800'
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <Badge
                            className={
                              product.stock > 0
                                ? 'bg-green-500 hover:bg-green-600'
                                : 'bg-red-500 hover:bg-red-600'
                            }
                          >
                            {product.stock > 0 ? 'Tersedia' : 'Stok Habis'}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              onClick={() => openEditDialog(product)}
                              className="bg-orange-500 hover:bg-orange-600 text-white"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
