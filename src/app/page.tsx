'use client';

import { useState, useEffect } from 'react';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  stock: number;
  category: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface PaymentSettings {
  qrisImage?: string;
  bcaAccount?: string;
  bcaName?: string;
  bniAccount?: string;
  bniName?: string;
  mandiriAccount?: string;
  mandiriName?: string;
  accountName?: string;
}

const getEmoji = (name: string): string => {
  const lower = name.toLowerCase();
  if (lower.includes('nasi')) return '🍛';
  if (lower.includes('mie')) return '🍜';
  if (lower.includes('ayam') || lower.includes('bakso') || lower.includes('sate')) return '🍗';
  if (lower.includes('burger')) return '🍔';
  if (lower.includes('teh')) return '🧊';
  if (lower.includes('kopi')) return '☕';
  if (lower.includes('jus')) return '🍊';
  if (lower.includes('campur')) return '🍧';
  if (lower.includes('martabak')) return '🥞';
  if (lower.includes('pisang')) return '🍌';
  if (lower.includes('es') || lower.includes('kelapa')) return '🥥';
  return '🍽️';
};

export default function CemalCemil() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<'transfer' | 'qris' | 'cod' | null>(null);
  const [codDpAmount, setCodDpAmount] = useState(0);
  const [uploadProof, setUploadProof] = useState<File | null>(null);
  const [orderData, setOrderData] = useState({ name: '', phone: '', address: '' });
  const [distance, setDistance] = useState(0);
  const [shippingFee, setShippingFee] = useState(0);
  const [successOrderData, setSuccessOrderData] = useState<{
    name: string;
    phone: string;
    total: number;
  } | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | 'MAKANAN' | 'MINUMAN'>('all');
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({});

  // Fetch products and payment settings from database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/products');
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        } else {
          setError('Gagal memuat produk');
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Terjadi kesalahan saat memuat produk');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    // Fetch payment settings
    const fetchPaymentSettings = async () => {
      try {
        const response = await fetch('/api/payment-settings');
        if (response.ok) {
          const data = await response.json();
          setPaymentSettings(data);
        }
      } catch (err) {
        console.error('Error fetching payment settings:', err);
      }
    };

    fetchPaymentSettings();
  }, []);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity < product.stock) {
          return prev.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        alert('Stok tidak mencukupi!');
        return prev;
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    alert(product.name + ' ditambahkan ke keranjang!');
  };

  const updateQuantity = (id: string, change: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + change);

          // Check if increasing and would exceed stock
          if (change > 0 && newQty > item.stock) {
            alert('Stok tidak mencukupi!');
            return item; // Return unchanged item
          }

          const finalQty = Math.min(newQty, item.stock);
          return { ...item, quantity: finalQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const isActive = p.active !== false;
    return matchesCategory && matchesSearch && isActive;
  });

  const foodCount = products.filter(p => p.category === 'MAKANAN').length;
  const drinkCount = products.filter(p => p.category === 'MINUMAN').length;

  const calculateShipping = () => {
    if (!orderData.address) {
      alert('Mohon masukkan alamat lengkap!');
      return;
    }
    // Fixed shipping fee: Rp 4.000 untuk semua pengiriman
    const fee = 4000;
    setDistance(1); // Dummy distance, tidak digunakan untuk perhitungan
    setShippingFee(fee);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderData.name || !orderData.phone || !orderData.address) {
      alert('Mohon lengkapi semua data!');
      return;
    }
    if (cart.length === 0) {
      alert('Keranjang kosong!');
      return;
    }
    calculateShipping();
    setShowCheckout(false);
    setShowPayment(true);
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUploadProof(file);
  };

  const calculateDpAmount = (totalAmount: number): number => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Rule 1: Order di atas Rp 50.000 wajib DP 30%
    if (totalAmount >= 50000) {
      const dp = Math.floor(totalAmount * 0.30); // 30% DP
      return Math.max(dp, 15000); // Min 15.000
    }

    // Rule 2: Order banyak item (> 5 items) tetap 40% DP
    if (totalItems > 5) {
      const dp = Math.floor(totalAmount * 0.40); // 40% DP
      return Math.max(dp, 20000); // Min 20.000
    }

    return 0;
  };

  const handlePayment = (method: 'transfer' | 'qris' | 'cod') => {
    setSelectedPayment(method);

    if (method === 'cod') {
      const totalAmount = cartTotal + shippingFee;
      const dp = calculateDpAmount(totalAmount);
      setCodDpAmount(dp);
    }
  };

  const confirmPayment = async () => {
    // Check if upload proof is required
    // Upload proof is required for: transfer, qris, or COD with DP
    // Upload proof is NOT required for: COD without DP
    const needsProof = selectedPayment !== 'cod' || codDpAmount > 0;

    if (needsProof && !uploadProof) {
      alert('Mohon upload bukti pembayaran!');
      return;
    }

    if (!selectedPayment) {
      alert('Mohon pilih metode pembayaran!');
      return;
    }

    // Validate stock before creating order
    const stockCheck = cart.find(item => item.quantity > item.stock);
    if (stockCheck) {
      alert(`Maaf, stok "${stockCheck.name}" tidak mencukupi. Tersedia: ${stockCheck.stock}, Diminta: ${stockCheck.quantity}`);
      return;
    }

    try {
      const totalAmount = cartTotal + shippingFee;
      const formData = new FormData();
      formData.append('customerName', orderData.name);
      formData.append('customerPhone', orderData.phone);
      formData.append('customerAddress', orderData.address);
      formData.append('distance', distance.toString());
      formData.append('shippingCost', shippingFee.toString());
      formData.append('totalAmount', totalAmount.toString());
      formData.append('paymentMethod', selectedPayment);

      // Add COD/DP related fields
      formData.append('paymentType', selectedPayment === 'cod' ? 'cod' : 'full');

      if (selectedPayment === 'cod') {
        formData.append('dpAmount', codDpAmount.toString());
        formData.append('dpStatus', codDpAmount > 0 ? 'pending' : 'not_required');
        formData.append('remainingAmount', (totalAmount - codDpAmount).toString());
      } else {
        formData.append('dpAmount', '0');
        formData.append('dpStatus', 'not_required');
        formData.append('remainingAmount', '0');
      }

      if (uploadProof) {
        formData.append('paymentProof', uploadProof);
      }

      formData.append('items', JSON.stringify(cart.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
      }))));

      const response = await fetch('/api/orders', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        // Save order data for success modal BEFORE clearing state
        const total = cartTotal + shippingFee;
        setSuccessOrderData({
          name: orderData.name,
          phone: orderData.phone,
          total: total,
        });
        
        // Then clear the state
        setShowPayment(false);
        setShowSuccess(true);
        setCart([]);
        setOrderData({ name: '', phone: '', address: '' });
        setDistance(0);
        setShippingFee(0);
        setSelectedPayment(null);
        setUploadProof(null);
      } else {
        const errorData = await response.json();
        alert(`Gagal membuat pesanan: ${errorData.error}${errorData.details ? '\n\nDetail: ' + errorData.details : ''}`);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert(`Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const resetOrder = () => {
    setShowSuccess(false);
    setSuccessOrderData(null);
    setSelectedPayment(null);
    setUploadProof(null);
    setCart([]);
    setOrderData({ name: '', phone: '', address: '' });
    setDistance(0);
    setShippingFee(0);
  };

  if (loading) {
    return (
      <div style={{minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(to bottom right, #fff7ed, #fef9c3, #fef2f2)'}}>
        <div>
          <div style={{fontSize: '48px', marginBottom: '16px'}}>🍔</div>
          <p style={{color: '#6b7280'}}>Memuat menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(to bottom right, #fff7ed, #fef9c3, #fef2f2)'}}>
        <div style={{textAlign: 'center'}}>
          <p style={{color: '#dc2626', fontSize: '18px', marginBottom: '16px'}}>⚠️ {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{background: '#f97316', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px'}}
          >
            Refresh Halaman
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', background: 'linear-gradient(to bottom right, #fff7ed, #fef9c3, #fef2f2)', fontFamily: 'system-ui, sans-serif', padding: '20px', display: 'flex', flexDirection: 'column'}}>
      <div style={{maxWidth: '1200px', margin: '0 auto', width: '100%'}}>
        <header style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px', padding: '16px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', position: 'sticky', top: '20px', zIndex: 100}}>
          <div>
            <h1 style={{fontSize: 'clamp(20px, 5vw, 28px)', fontWeight: 'bold', background: 'linear-gradient(to right, #f97316, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0, lineHeight: '1.2'}}>
              🍔 CemalCemil
            </h1>
            <p style={{margin: '4px 0 0 0', color: '#6b7280', fontSize: 'clamp(11px, 2.5vw, 14px)'}}>Makanan & Minuman Lezat</p>
          </div>
          <button onClick={() => setIsCartOpen(true)} style={{background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', border: 'none', padding: 'clamp(8px 16px, 2.5vw 4vw, 12px 24px)', borderRadius: '25px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', position: 'relative', fontSize: 'clamp(12px, 3vw, 14px)'}}>
            🛒 Keranjang
            {totalItems > 0 && (
              <span style={{background: '#dc2626', color: 'white', borderRadius: '50%', width: 'clamp(20px, 4vw, 24px)', height: 'clamp(20px, 4vw, 24px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'clamp(10px, 2.5vw, 12px)', position: 'absolute', top: '-6px', right: '-6px'}}>
                {totalItems}
              </span>
            )}
          </button>
        </header>

        <div style={{textAlign: 'center', marginBottom: '40px', padding: '40px 20px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}}>
          <h2 style={{fontSize: '36px', fontWeight: 'bold', marginBottom: '12px', color: '#1f2937'}}>Selamat Datang di CemalCemil!</h2>
          <p style={{fontSize: '18px', color: '#6b7280', margin: 0}}>Pesan makanan favoritmu, bayar dulu, makanan diantar! 💳</p>
        </div>

        <h2 style={{fontSize: '28px', fontWeight: 'bold', marginBottom: '24px', color: '#1f2937'}}>Menu Kami</h2>

        {/* Category Filter */}
        <div style={{display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap'}}>
          <button 
            onClick={() => setActiveCategory('all')}
            style={{
              background: activeCategory === 'all' ? 'linear-gradient(to right, #f97316, #ef4444)' : 'white',
              color: activeCategory === 'all' ? 'white' : '#1f2937',
              border: activeCategory === 'all' ? 'none' : '2px solid #e5e7eb',
              padding: '10px 24px',
              borderRadius: '25px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🍽️ Semua ({products.length})
          </button>
          <button 
            onClick={() => setActiveCategory('MAKANAN')}
            style={{
              background: activeCategory === 'MAKANAN' ? 'linear-gradient(to right, #f97316, #ef4444)' : 'white',
              color: activeCategory === 'MAKANAN' ? 'white' : '#1f2937',
              border: activeCategory === 'MAKANAN' ? 'none' : '2px solid #e5e7eb',
              padding: '10px 24px',
              borderRadius: '25px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🍔 Makanan ({foodCount})
          </button>
          <button 
            onClick={() => setActiveCategory('MINUMAN')}
            style={{
              background: activeCategory === 'MINUMAN' ? 'linear-gradient(to right, #f97316, #ef4444)' : 'white',
              color: activeCategory === 'MINUMAN' ? 'white' : '#1f2937',
              border: activeCategory === 'MINUMAN' ? 'none' : '2px solid #e5e7eb',
              padding: '10px 24px',
              borderRadius: '25px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🥤 Minuman ({drinkCount})
          </button>
        </div>

        {/* Search Bar */}
        <div style={{marginBottom: '30px'}}>
          <div style={{position: 'relative'}}>
            <input
              type="text"
              placeholder="🔍 Cari makanan atau minuman..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '16px 20px 16px 50px',
                fontSize: '15px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                outline: 'none',
                transition: 'all 0.3s ease',
                background: 'white'
              }}
              onFocus={(e) => e.target.style.borderColor = '#f97316'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <span style={{position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', opacity: '0.5'}}>
              🔍
            </span>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div style={{textAlign: 'center', padding: '60px 20px', color: '#6b7280', background: 'white', borderRadius: '12px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🔍</div>
            <p style={{fontSize: '16px', marginBottom: '16px'}}>
              {searchQuery ? `Tidak ditemukan produk dengan kata "${searchQuery}"` : 'Belum ada produk'}
            </p>
            <p style={{fontSize: '14px'}}>
              {searchQuery ? 'Coba kata kunci lain' : 'Silakan tambahkan produk melalui panel admin di '}
              <a href="/admin" style={{color: '#f97316', textDecoration: 'underline'}}>/admin</a>
            </p>
          </div>
        ) : (
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px', marginBottom: '40px'}}>
            {filteredProducts.map((product) => (
              <div key={product.id} style={{
                background: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                overflow: 'hidden',
                opacity: product.stock === 0 ? '0.6' : '1',
                transition: 'opacity 0.3s ease'
              }}>
                <div style={{height: '180px', background: product.stock === 0 ? '#f3f4f6' : 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                  {product.stock === 0 ? (
                    <span style={{fontSize: '40px', opacity: '0.3'}}>❌</span>
                  ) : product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{width: '100%', height: '100%', objectFit: 'cover'}}
                      onError={(e) => {
                        // Fallback to emoji if image fails to load
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement;
                        if (fallback) {
                          fallback.innerHTML = `<span style="font-size: 70px">${getEmoji(product.name)}</span>`;
                        }
                      }}
                    />
                  ) : (
                    <span style={{fontSize: '70px'}}>{getEmoji(product.name)}</span>
                  )}
                </div>
                <div style={{padding: '16px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px'}}>
                    <h3 style={{fontSize: '16px', fontWeight: 'bold', color: '#1f2937', margin: 0, flex: 1, paddingRight: '8px'}}>{product.name}</h3>
                    <span style={{fontSize: '11px', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold', background: product.category === 'MAKANAN' ? '#f97316' : '#3b82f6', color: 'white'}}>
                      {product.category}
                    </span>
                  </div>
                  <p style={{fontSize: '13px', color: '#6b7280', marginBottom: '12px', margin: '0 0 12px 0'}}>{product.description}</p>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px'}}>
                    <span style={{fontSize: '18px', fontWeight: 'bold', color: '#f97316'}}>Rp {product.price.toLocaleString('id-ID')}</span>
                    {product.stock === 0 ? (
                      <span style={{
                        fontSize: '12px',
                        padding: '4px 12px',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        background: '#ef4444',
                        color: 'white'
                      }}>
                        STOK HABIS
                      </span>
                    ) : (
                      <span style={{fontSize: '12px', color: product.stock < 10 ? '#dc2626' : '#6b7280'}}>
                        Stok: {product.stock}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.stock === 0}
                    style={{
                      width: '100%',
                      background: product.stock === 0 ? '#d1d5db' : 'linear-gradient(to right, #f97316, #ef4444)',
                      color: 'white',
                      border: 'none',
                      padding: '10px',
                      borderRadius: '6px',
                      fontWeight: 'bold',
                      cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                      fontSize: '13px',
                      opacity: product.stock === 0 ? '0.7' : '1'
                    }}
                  >
                    {product.stock === 0 ? 'STOK HABIS' : '+ Keranjang'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{padding: '30px', background: 'linear-gradient(to right, #f97316, #ef4444)', borderRadius: '12px', color: 'white', textAlign: 'center', marginBottom: '20px'}}>
          <h3 style={{fontSize: '22px', fontWeight: 'bold', marginBottom: '12px', margin: '0 0 12px 0'}}>🍔 Tentang CemalCemil</h3>
          <p style={{margin: '0 0 12px 0', fontSize: '15px', lineHeight: '1.6'}}>
            CemalCemil adalah platform pemesanan makanan dan minuman online yang menyediakan berbagai pilihan menu lezat untuk menemani harimu.
          </p>
          <p style={{margin: '0 0 12px 0', fontSize: '15px', lineHeight: '1.6'}}>
            Dengan sistem pembayaran transfer/QRIS terlebih dahulu, kami menjamin keamanan transaksi Anda. Pesanan Anda akan kami verifikasi dan segera dikirim setelah pembayaran terkonfirmasi.
          </p>
          <p style={{margin: 0, fontSize: '14px', opacity: 0.95}}>
            ⏰ Buka setiap hari: 09.00 - 22.00 WIB<br/>
            🚚 Ongkir tetap Rp 4.000 untuk semua area
          </p>
        </div>
      </div>

      {isCartOpen && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'}}>
          <div style={{background: 'white', borderRadius: '12px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '24px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2 style={{margin: 0, fontSize: '22px', fontWeight: 'bold'}}>🛒 Keranjang</h2>
              <button onClick={() => setIsCartOpen(false)} style={{background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer'}}>✕</button>
            </div>
            {cart.length === 0 ? (
              <div style={{textAlign: 'center', padding: '40px 0', color: '#6b7280'}}>
                <div style={{fontSize: '48px', marginBottom: '16px'}}>🛒</div>
                <p>Keranjang kosong</p>
              </div>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.id} style={{padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', marginBottom: '12px'}}>
                    <div style={{display: 'flex', gap: '12px', alignItems: 'flex-start'}}>
                      <div style={{width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', background: '#fff7ed', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{width: '100%', height: '100%', objectFit: 'cover'}}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const fallback = e.currentTarget.parentElement;
                              if (fallback) {
                                fallback.innerHTML = `<span style="font-size: 30px">${getEmoji(item.name)}</span>`;
                              }
                            }}
                          />
                        ) : (
                          <span style={{fontSize: '30px'}}>{getEmoji(item.name)}</span>
                        )}
                      </div>
                      <div style={{flex: 1}}>
                        <h4 style={{margin: '0 0 4px 0', fontWeight: 'bold'}}>{item.name}</h4>
                        <p style={{margin: '0 0 8px 0', color: '#f97316', fontWeight: 'bold'}}>Rp {item.price.toLocaleString('id-ID')}</p>
                        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                          <button onClick={() => updateQuantity(item.id, -1)} style={{background: '#f3f4f6', border: 'none', width: '28px', height: '28px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'}}>-</button>
                          <span style={{minWidth: '30px', textAlign: 'center', fontWeight: 'bold'}}>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} style={{background: '#f3f4f6', border: 'none', width: '28px', height: '28px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'}}>+</button>
                          <button onClick={() => removeFromCart(item.id)} style={{marginLeft: 'auto', background: '#dc2626', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px'}}>Hapus</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div style={{borderTop: '2px solid #e5e7eb', paddingTop: '16px', marginTop: '16px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold'}}>
                    <span>Subtotal:</span>
                    <span style={{color: '#f97316'}}>Rp {cartTotal.toLocaleString('id-ID')}</span>
                  </div>
                </div>
                <button onClick={() => {setIsCartOpen(false); setShowCheckout(true);}} style={{width: '100%', background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '16px'}}>
                  Lanjut ke Pembayaran 💳
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {showCheckout && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'}}>
          <div style={{background: 'white', borderRadius: '12px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '24px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2 style={{margin: 0, fontSize: '22px', fontWeight: 'bold'}}>📋 Data Pengiriman</h2>
              <button onClick={() => setShowCheckout(false)} style={{background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer'}}>✕</button>
            </div>
            <form onSubmit={handleCheckout}>
              <div style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '6px', fontWeight: 'bold'}}>Nama Lengkap *</label>
                <input type="text" value={orderData.name} onChange={(e) => setOrderData({...orderData, name: e.target.value})} placeholder="Masukkan nama lengkap" required style={{width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px'}} />
              </div>
              <div style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '6px', fontWeight: 'bold'}}>Nomor HP *</label>
                <input type="tel" value={orderData.phone} onChange={(e) => setOrderData({...orderData, phone: e.target.value})} placeholder="08xxxxxxxxxx" required style={{width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px'}} />
              </div>
              <div style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '6px', fontWeight: 'bold'}}>Alamat Lengkap *</label>
                <textarea value={orderData.address} onChange={(e) => setOrderData({...orderData, address: e.target.value})} placeholder="Masukkan alamat lengkap" required rows={3} style={{width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px'}} />
              </div>
              <div style={{background: '#fef3c7', padding: '16px', borderRadius: '8px', marginBottom: '16px'}}>
                <div style={{fontWeight: 'bold', marginBottom: '8px'}}>Ringkasan Pesanan:</div>
                {cart.map((item) => (
                  <div key={item.id} style={{display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px'}}>
                    <span>{item.name} x{item.quantity}</span>
                    <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                  </div>
                ))}
                <div style={{borderTop: '1px solid #d97706', marginTop: '8px', paddingTop: '8px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between'}}>
                  <span>Subtotal:</span>
                  <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>
              <div style={{display: 'flex', gap: '12px'}}>
                <button type="button" onClick={() => setShowCheckout(false)} style={{flex: 1, background: '#f3f4f6', color: '#1f2937', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'}}>Kembali</button>
                <button type="submit" style={{flex: 1, background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'}}>Lanjut ke Pembayaran</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayment && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'}}>
          <div style={{background: 'white', borderRadius: '12px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '24px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2 style={{margin: 0, fontSize: '22px', fontWeight: 'bold'}}>💳 Pembayaran</h2>
              <button onClick={() => setShowPayment(false)} style={{background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer'}}>✕</button>
            </div>
            {!selectedPayment ? (
              <>
                <div style={{background: '#eff6ff', padding: '16px', borderRadius: '8px', marginBottom: '20px', border: '2px solid #3b82f6'}}>
                  <div style={{fontWeight: 'bold', fontSize: '18px', marginBottom: '8px', color: '#1e40af'}}>Total Pembayaran</div>
                  <div style={{fontSize: '28px', fontWeight: 'bold', color: '#dc2626'}}>Rp {(cartTotal + shippingFee).toLocaleString('id-ID')}</div>
                  <div style={{fontSize: '13px', color: '#6b7280', marginTop: '8px'}}>Belanja: Rp {cartTotal.toLocaleString('id-ID')} + Ongkir: Rp 4.000</div>
                </div>
                <div style={{marginBottom: '20px'}}>
                  <label style={{display: 'block', marginBottom: '12px', fontWeight: 'bold', fontSize: '16px'}}>Pilih Metode Pembayaran:</label>
                  <button onClick={() => handlePayment('transfer')} style={{width: '100%', background: 'white', border: '2px solid #e5e7eb', padding: '20px', borderRadius: '12px', marginBottom: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <span style={{fontSize: '40px'}}>🏦</span>
                    <div style={{textAlign: 'left'}}>
                      <div style={{fontWeight: 'bold', fontSize: '16px'}}>Transfer Bank</div>
                      <div style={{fontSize: '13px', color: '#6b7280'}}>BCA, BNI, Mandiri, BRI</div>
                    </div>
                  </button>
                  <button onClick={() => handlePayment('qris')} style={{width: '100%', background: 'white', border: '2px solid #e5e7eb', padding: '20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <span style={{fontSize: '40px'}}>📱</span>
                    <div style={{textAlign: 'left'}}>
                      <div style={{fontWeight: 'bold', fontSize: '16px'}}>QRIS</div>
                      <div style={{fontSize: '13px', color: '#6b7280'}}>Scan QR untuk pembayaran</div>
                    </div>
                  </button>
                  <button onClick={() => handlePayment('cod')} style={{width: '100%', background: 'white', border: '2px solid #e5e7eb', padding: '20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <span style={{fontSize: '40px'}}>🛵</span>
                    <div style={{textAlign: 'left'}}>
                      <div style={{fontWeight: 'bold', fontSize: '16px'}}>COD (Bayar di Tempat)</div>
                      <div style={{fontSize: '13px', color: '#6b7280'}}>Bayar sebagian dulu, sisanya saat kurir sampai</div>
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <>
                {selectedPayment === 'transfer' && (
                  <div style={{marginBottom: '20px'}}>
                    <div style={{background: '#eff6ff', padding: '20px', borderRadius: '8px', marginBottom: '16px'}}>
                      <h3 style={{margin: '0 0 12px 0', fontSize: '18px', fontWeight: 'bold', color: '#1e40af'}}>🏦 Transfer Bank</h3>
                      <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                        {paymentSettings.bcaAccount && (
                          <div>
                            <div><strong>BCA:</strong> {paymentSettings.bcaAccount}</div>
                            <div><strong>a.n:</strong> {paymentSettings.bcaName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                          </div>
                        )}
                        {paymentSettings.bniAccount && (
                          <div style={{marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #bfdbfe'}}>
                            <div><strong>BNI:</strong> {paymentSettings.bniAccount}</div>
                            <div><strong>a.n:</strong> {paymentSettings.bniName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                          </div>
                        )}
                        {paymentSettings.mandiriAccount && (
                          <div style={{marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #bfdbfe'}}>
                            <div><strong>Mandiri:</strong> {paymentSettings.mandiriAccount}</div>
                            <div><strong>a.n:</strong> {paymentSettings.mandiriName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                          </div>
                        )}
                        {!paymentSettings.bcaAccount && !paymentSettings.bniAccount && !paymentSettings.mandiriAccount && (
                          <p style={{color: '#dc2626', fontSize: '13px'}}>Belum ada rekening bank yang diatur. Silakan hubungi admin.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                {selectedPayment === 'qris' && (
                  <div style={{marginBottom: '20px'}}>
                    <div style={{background: '#eff6ff', padding: '20px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center'}}>
                      <h3 style={{margin: '0 0 16px 0', fontSize: '18px', fontWeight: 'bold', color: '#1e40af'}}>📱 Scan QRIS</h3>
                      {paymentSettings.qrisImage ? (
                        <div style={{background: 'white', padding: '20px', borderRadius: '8px', display: 'inline-block', border: '2px solid #3b82f6'}}>
                          <img
                            src={paymentSettings.qrisImage}
                            alt="QRIS Code"
                            style={{width: '200px', height: '200px', objectFit: 'contain'}}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const fallback = e.currentTarget.parentElement;
                              if (fallback) {
                                fallback.innerHTML = '<div style="width: 200px; height: 200px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; color: #6b7280;"><span style="font-size: 48px">📱</span><span>Gagal memuat QRIS</span></div>';
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div style={{background: '#fef3c7', padding: '20px', borderRadius: '8px', border: '2px solid #f59e0b'}}>
                          <span style={{fontSize: '48px', display: 'block', marginBottom: '12px'}}>⚠️</span>
                          <p style={{margin: 0, color: '#92400e', fontSize: '14px'}}>QRIS belum diatur. Silakan hubungi admin untuk mengupload QRIS.</p>
                        </div>
                      )}
                      <p style={{marginTop: '12px', fontSize: '13px', color: '#6b7280'}}>Scan dengan e-wallet (GoPay, OVO, Dana, ShopeePay)</p>
                    </div>
                  </div>
                )}
                {selectedPayment === 'cod' && (
                  <div style={{marginBottom: '20px'}}>
                    <div style={{background: '#eff6ff', padding: '20px', borderRadius: '8px', marginBottom: '16px'}}>
                      <h3 style={{margin: '0 0 12px 0', fontSize: '18px', fontWeight: 'bold', color: '#1e40af'}}>🛵 COD (Bayar di Tempat)</h3>
                      <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                        <div><strong>Metode:</strong> Bayar sebagian dulu, sisanya saat kurir sampai</div>
                      </div>
                    </div>

                    {codDpAmount > 0 ? (
                      <>
                        <div style={{background: '#ecfdf5', padding: '16px', borderRadius: '8px', marginBottom: '16px', border: '2px solid #10b981'}}>
                          <div style={{fontWeight: 'bold', marginBottom: '8px', color: '#065f46'}}>💳 Down Payment (DP)</div>
                          <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                            <div>DP yang harus dibayar: <strong>Rp {codDpAmount.toLocaleString('id-ID')}</strong></div>
                            <div>Sisa pembayaran (saat COD): <strong>Rp {(cartTotal + shippingFee - codDpAmount).toLocaleString('id-ID')}</strong></div>
                          </div>
                        </div>

                        <div style={{background: '#fff7ed', padding: '16px', borderRadius: '8px', marginBottom: '16px', border: '2px solid #f97316'}}>
                          <div style={{fontWeight: 'bold', marginBottom: '8px', color: '#9a3412'}}>🏦 Rekening untuk DP</div>
                          <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                            {paymentSettings.bcaAccount && (
                              <div><strong>BCA:</strong> {paymentSettings.bcaAccount} a.n. {paymentSettings.bcaName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                            )}
                            {paymentSettings.bniAccount && (
                              <div style={{marginTop: '8px'}}><strong>BNI:</strong> {paymentSettings.bniAccount} a.n. {paymentSettings.bniName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                            )}
                            {paymentSettings.mandiriAccount && (
                              <div style={{marginTop: '8px'}}><strong>Mandiri:</strong> {paymentSettings.mandiriAccount} a.n. {paymentSettings.mandiriName || paymentSettings.accountName || 'CemalCemil Official'}</div>
                            )}
                            {!paymentSettings.bcaAccount && !paymentSettings.bniAccount && !paymentSettings.mandiriAccount && (
                              <p style={{color: '#dc2626', fontSize: '13px'}}>Belum ada rekening bank yang diatur. Silakan hubungi admin.</p>
                            )}
                          </div>
                        </div>

                        <div style={{marginBottom: '20px'}}>
                          <div style={{background: '#eff6ff', padding: '20px', borderRadius: '8px', marginBottom: '16px', textAlign: 'center'}}>
                            <h3 style={{margin: '0 0 16px 0', fontSize: '18px', fontWeight: 'bold', color: '#1e40af'}}>📱 Scan QRIS untuk DP</h3>
                            <div style={{background: 'white', padding: '20px', borderRadius: '8px', display: 'inline-block', border: '2px solid #3b82f6'}}>
                              {paymentSettings.qrisImage ? (
                                <img
                                  src={paymentSettings.qrisImage}
                                  alt="QRIS Code"
                                  style={{width: '200px', height: '200px', objectFit: 'contain'}}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fallback = e.currentTarget.parentElement;
                                    if (fallback) {
                                      fallback.innerHTML = '<div style="width: 200px; height: 200px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; color: #6b7280;"><span style="font-size: 48px">📱</span><span>Gagal memuat QRIS</span></div>';
                                    }
                                  }}
                                />
                              ) : (
                                <div style={{width: '200px', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#6b7280', flexDirection: 'column', gap: '8px'}}>
                                  <span style={{fontSize: '48px'}}>📱</span>
                                  <span>QRIS belum diatur</span>
                                  <span style={{fontSize: '10px', color: '#9ca3af'}}>Silakan hubungi admin</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div style={{background: '#ecfdf5', padding: '16px', borderRadius: '8px', marginBottom: '16px', border: '2px solid #10b981'}}>
                        <div style={{fontWeight: 'bold', marginBottom: '8px', color: '#065f46'}}>✓ COD Tanpa DP</div>
                        <div style={{fontSize: '14px', color: '#065f46'}}>
                          Anda bisa langsung bayar full saat kurir sampai!
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div style={{background: '#fef3c7', padding: '16px', borderRadius: '8px', marginBottom: '20px'}}>
                  <div style={{fontWeight: 'bold', marginBottom: '8px'}}>
                    {selectedPayment === 'cod' && codDpAmount > 0
                      ? '💵 DP yang harus dibayar:'
                      : '💰 Total yang harus dibayar:'}
                  </div>
                  <div style={{fontSize: '24px', fontWeight: 'bold', color: '#dc2626'}}>
                    {selectedPayment === 'cod' && codDpAmount > 0
                      ? `Rp ${codDpAmount.toLocaleString('id-ID')}`
                      : `Rp ${(cartTotal + shippingFee).toLocaleString('id-ID')}`}
                  </div>
                  {selectedPayment === 'cod' && codDpAmount > 0 && (
                    <div style={{fontSize: '13px', color: '#6b7280', marginTop: '4px'}}>
                      Sisa saat COD: Rp {(cartTotal + shippingFee - codDpAmount).toLocaleString('id-ID')}
                    </div>
                  )}
                </div>
                {/* Upload Bukti Pembayaran - Hanya muncul jika dibutuhkan */}
                {selectedPayment !== 'cod' || codDpAmount > 0 ? (
                  <div style={{marginBottom: '20px'}}>
                    <label style={{display: 'block', marginBottom: '8px', fontWeight: 'bold'}}>
                      {selectedPayment === 'cod' && codDpAmount > 0
                        ? '📎 Upload Bukti DP *'
                        : '📎 Upload Bukti Pembayaran *'}
                    </label>
                    <input type="file" accept="image/*" onChange={handleProofUpload} required style={{width: '100%', padding: '12px', border: '2px dashed #e5e7eb', borderRadius: '8px', cursor: 'pointer'}} />
                    {uploadProof && <div style={{marginTop: '8px', fontSize: '13px', color: '#059669'}}>✅ File terpilih: {uploadProof.name}</div>}
                    <p style={{fontSize: '12px', color: '#6b7280', marginTop: '8px'}}>
                      {selectedPayment === 'cod' && codDpAmount > 0
                        ? 'Upload screenshot bukti transfer DP'
                        : 'Upload screenshot bukti transfer atau QRIS payment'}
                    </p>
                  </div>
                ) : null}
                <div style={{display: 'flex', gap: '12px'}}>
                  <button onClick={() => setSelectedPayment(null)} style={{flex: 1, background: '#f3f4f6', color: '#1f2937', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'}}>Kembali</button>
                  <button onClick={confirmPayment} style={{flex: 1, background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'}}>Konfirmasi Pembayaran</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showSuccess && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'}}>
          <div style={{background: 'white', borderRadius: '12px', maxWidth: '450px', width: '100%', padding: '32px', textAlign: 'center'}}>
            <div style={{fontSize: '64px', marginBottom: '16px'}}>✅</div>
            <h2 style={{margin: '0 0 12px 0', fontSize: '24px', fontWeight: 'bold', color: '#059669'}}>Pesanan Berhasil!</h2>
            <p style={{color: '#6b7280', marginBottom: '20px', lineHeight: '1.6'}}>Terima kasih telah berbelanja di CemalCemil! Pesanan Anda sedang kami verifikasi dan akan segera diproses.</p>
            {successOrderData && (
              <div style={{background: '#f0fdf4', padding: '16px', borderRadius: '8px', marginBottom: '20px', textAlign: 'left'}}>
                <div style={{fontWeight: 'bold', marginBottom: '8px', color: '#166534'}}>📋 Detail Pesanan:</div>
                <div style={{fontSize: '13px', color: '#4b5563'}}>
                  <div><strong>Nama:</strong> {successOrderData.name}</div>
                  <div><strong>Telepon:</strong> {successOrderData.phone}</div>
                  <div><strong>Total:</strong> Rp {successOrderData.total.toLocaleString('id-ID')}</div>
                  <div><strong>Status:</strong> <span style={{color: '#f59e0b', fontWeight: 'bold'}}>Menunggu Verifikasi Pembayaran</span></div>
                </div>
              </div>
            )}
            <button onClick={resetOrder} style={{width: '100%', background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px'}}>Belanja Lagi 🛒</button>
          </div>
        </div>
      )}

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/6281234567890?text=Halo%20CemalCemil,%20saya%20ingin%20bertanya%20tentang%20produk%20Anda"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          position: 'fixed',
          bottom: '100px',
          right: '20px',
          background: '#25D366',
          color: 'white',
          borderRadius: '50%',
          width: '60px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '30px',
          textDecoration: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 999,
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
        }}
        title="Hubungi kami di WhatsApp"
      >
        💬
      </a>

      <footer style={{background: 'linear-gradient(to right, #f97316, #ef4444)', color: 'white', padding: '30px 20px', textAlign: 'center', marginTop: 'auto', borderRadius: '12px'}}>
        <h3 style={{fontSize: '22px', fontWeight: 'bold', marginBottom: '8px', margin: '0 0 8px 0'}}>🍔 CemalCemil</h3>
        <p style={{margin: '0 0 12px 0', fontSize: '15px', opacity: 0.95}}>Bayar dulu, pesanan diantar! 💳</p>
        <p style={{fontSize: '13px', opacity: 0.85, margin: 0}}>© 2025 CemalCemil. Semua hak dilindungi.</p>
      </footer>
    </div>
  );
}
