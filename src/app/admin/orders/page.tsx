'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Package, Clock, CheckCircle, Truck, XCircle, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    image: string;
  };
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  distance: number;
  shippingCost: number;
  totalAmount: number;
  paymentMethod: string;
  paymentProof: string | null;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.whatsappUrl) {
          const confirmSend = confirm('Status pesanan berhasil diupdate!\n\nApakah Anda ingin mengirim notifikasi WhatsApp ke pelanggan?');
          if (confirmSend) {
            window.open(data.whatsappUrl, '_blank');
          }
        } else {
          alert('Status pesanan berhasil diupdate!');
        }
        
        fetchOrders();
      } else {
        alert('Gagal update status pesanan');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Terjadi kesalahan. Coba lagi.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Menunggu Verifikasi</Badge>;
      case 'verified':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Terverifikasi</Badge>;
      case 'processing':
        return <Badge className="bg-orange-500 hover:bg-orange-600">Diproses</Badge>;
      case 'completed':
        return <Badge className="bg-green-500 hover:bg-green-600">Selesai</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500 hover:bg-red-600">Dibatalkan</Badge>;
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'processing':
        return <Package className="w-5 h-5 text-orange-500" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === filterStatus);

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    verified: orders.filter(o => o.status === 'verified').length,
    processing: orders.filter(o => o.status === 'processing').length,
    completed: orders.filter(o => o.status === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-orange-500" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Pesanan
                </h1>
                <p className="text-sm text-gray-600">Kelola Pesanan Masuk</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/admin"
                className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors"
              >
                ← Kembali ke Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card className="border-2 border-orange-200 bg-white">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Total Pesanan</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 border-yellow-200 bg-white">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Menunggu</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 border-blue-200 bg-white">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Terverifikasi</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{stats.verified}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 border-orange-200 bg-white">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Diproses</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{stats.processing}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 border-green-200 bg-white">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-gray-600 text-sm">Selesai</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <Card className="border-2 border-orange-200 bg-white mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Filter Status:</span>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48 border-2 border-orange-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="pending">Menunggu Verifikasi</SelectItem>
                  <SelectItem value="verified">Terverifikasi</SelectItem>
                  <SelectItem value="processing">Diproses</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        {loading ? (
          <Card className="border-2 border-orange-200 bg-white">
            <CardContent className="p-12 text-center text-gray-500">
              Memuat pesanan...
            </CardContent>
          </Card>
        ) : filteredOrders.length === 0 ? (
          <Card className="border-2 border-orange-200 bg-white">
            <CardContent className="p-12 text-center text-gray-500">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">Tidak ada pesanan</p>
              <p className="text-sm">
                {filterStatus === 'all' 
                  ? 'Belum ada pesanan masuk' 
                  : `Tidak ada pesanan dengan status "${filterStatus}"`}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.id} className="border-2 border-orange-200 bg-white hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Order Info */}
                    <div className="lg:col-span-2">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            {getStatusIcon(order.status)}
                            <h3 className="text-lg font-bold text-gray-800">
                              #{order.id.slice(-8).toUpperCase()}
                            </h3>
                          </div>
                          <p className="text-sm text-gray-500">
                            {new Date(order.createdAt).toLocaleString('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(order.status)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Nama Pelanggan</p>
                          <p className="font-semibold text-gray-800">{order.customerName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Telepon</p>
                          <p className="font-semibold text-gray-800">{order.customerPhone}</p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-600 mb-1">Alamat Pengiriman</p>
                          <p className="text-gray-800">{order.customerAddress}</p>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="bg-orange-50 rounded-lg p-4 mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Item Pesanan:</p>
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded overflow-hidden bg-white flex-shrink-0">
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-gray-800">{item.product.name}</p>
                                <p className="text-sm text-gray-600">
                                  {item.quantity} x Rp {item.price.toLocaleString('id-ID')}
                                </p>
                              </div>
                              <p className="font-semibold text-orange-600">
                                Rp {(item.quantity * item.price).toLocaleString('id-ID')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600 mb-1">Metode Pembayaran</p>
                          <p className="font-semibold text-gray-800 capitalize">
                            {order.paymentMethod === 'transfer' ? 'Transfer Bank' : 'QRIS'}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Ongkos Kirim</p>
                          <p className="font-semibold text-gray-800">
                            Rp {order.shippingCost.toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Jarak</p>
                          <p className="font-semibold text-gray-800">{order.distance} km</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Total</p>
                          <p className="font-bold text-orange-600 text-lg">
                            Rp {order.totalAmount.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Proof & Actions */}
                    <div className="lg:col-span-1">
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Bukti Pembayaran:</p>
                        {order.paymentProof ? (
                          <a
                            href={order.paymentProof}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                          >
                            <div className="relative group cursor-pointer">
                              <img
                                src={order.paymentProof}
                                alt="Bukti Pembayaran"
                                className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                              />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <ImageIcon className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </a>
                        ) : (
                          <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                            <ImageIcon className="w-12 h-12" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Update Status:</p>
                        <Select
                          value={order.status}
                          onValueChange={(value) => updateOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-full border-2 border-orange-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Menunggu Verifikasi</SelectItem>
                            <SelectItem value="verified">Terverifikasi</SelectItem>
                            <SelectItem value="processing">Diproses</SelectItem>
                            <SelectItem value="completed">Selesai</SelectItem>
                            <SelectItem value="cancelled">Dibatalkan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
