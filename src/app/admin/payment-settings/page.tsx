'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store, Save, ArrowLeft, Upload, CreditCard, QrCode, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PaymentSettings {
  id?: string;
  qrisImage?: string;
  bcaAccount?: string;
  bcaName?: string;
  bniAccount?: string;
  bniName?: string;
  mandiriAccount?: string;
  mandiriName?: string;
  accountName?: string;
}

export default function PaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings>({});
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [qrisPreview, setQrisPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/login');
        if (response.ok) {
          const data = await response.json();
          setIsAuthenticated(data.authenticated);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      }
    };

    checkAuth();
  }, []);

  // Fetch payment settings
  useEffect(() => {
    if (isAuthenticated) {
      fetchSettings();
    }
  }, [isAuthenticated]);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/payment-settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
        setQrisPreview(data.qrisImage || '');
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
    }
  };

  const handleQrisUpload = async (file: File): Promise<string | undefined> => {
    const formData = new FormData();
    formData.append('file', file);

    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.json();
      throw new Error(errorData.error || 'Gagal mengupload gambar');
    }

    const uploadData = await uploadResponse.json();
    return uploadData.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let qrisImageUrl = settings.qrisImage;

      // Upload QRIS image if a new file is selected
      if (qrisFile) {
        qrisImageUrl = await handleQrisUpload(qrisFile);
      }

      const response = await fetch('/api/payment-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrisImage: qrisImageUrl,
          bcaAccount: settings.bcaAccount,
          bcaName: settings.bcaName,
          bniAccount: settings.bniAccount,
          bniName: settings.bniName,
          mandiriAccount: settings.mandiriAccount,
          mandiriName: settings.mandiriName,
          accountName: settings.accountName,
        }),
      });

      if (response.ok) {
        alert('Pengaturan pembayaran berhasil disimpan!');
        fetchSettings();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal menyimpan pengaturan');
      }
    } catch (error) {
      console.error('Error saving payment settings:', error);
      alert((error as Error).message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-orange-200 shadow-2xl">
          <CardContent className="p-8 text-center">
            <p className="text-gray-600">Silakan login terlebih dahulu</p>
            <Link href="/admin/login">
              <Button className="mt-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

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
                <p className="text-sm text-gray-600">Pengaturan Pembayaran</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="outline" className="border-2 border-orange-200">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Kembali ke Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* QRIS Section */}
            <Card className="border-2 border-orange-200 bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-orange-500" />
                  QRIS Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current QRIS Preview */}
                {(qrisPreview || settings.qrisImage) && (
                  <div className="p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                      QRIS Saat Ini:
                    </Label>
                    <div className="relative w-full h-auto max-w-xs mx-auto">
                      <img
                        src={qrisPreview || settings.qrisImage}
                        alt="QRIS Preview"
                        className="w-full h-auto rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* Upload New QRIS */}
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Upload QRIS Baru:
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setQrisFile(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setQrisPreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="flex-1 border-2 border-orange-200"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Format yang didukung: PNG, JPG, JPEG. Maksimal 5MB.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Account Details Section */}
            <Card className="border-2 border-orange-200 bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <User className="w-5 h-5 text-orange-500" />
                  Detail Akun
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="accountName" className="text-sm font-semibold text-gray-700 mb-2 block">
                    Nama Pemilik Rekening
                  </Label>
                  <Input
                    id="accountName"
                    type="text"
                    value={settings.accountName || ''}
                    onChange={(e) => setSettings({ ...settings, accountName: e.target.value })}
                    placeholder="Contoh: Cemal Cemil Store"
                    className="border-2 border-orange-200"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Bank Accounts Section */}
            <Card className="border-2 border-orange-200 bg-white lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-orange-500" />
                  Rekening Bank
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* BCA */}
                  <div className="space-y-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">BCA</span>
                      </div>
                      <h3 className="font-bold text-gray-800">Bank BCA</h3>
                    </div>
                    <div>
                      <Label htmlFor="bcaAccount" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Nomor Rekening
                      </Label>
                      <Input
                        id="bcaAccount"
                        type="text"
                        value={settings.bcaAccount || ''}
                        onChange={(e) => setSettings({ ...settings, bcaAccount: e.target.value })}
                        placeholder="Contoh: 1234567890"
                        className="border-2 border-blue-200"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bcaName" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Atas Nama
                      </Label>
                      <Input
                        id="bcaName"
                        type="text"
                        value={settings.bcaName || ''}
                        onChange={(e) => setSettings({ ...settings, bcaName: e.target.value })}
                        placeholder="Nama pemilik rekening"
                        className="border-2 border-blue-200"
                      />
                    </div>
                  </div>

                  {/* BNI */}
                  <div className="space-y-4 p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">BNI</span>
                      </div>
                      <h3 className="font-bold text-gray-800">Bank BNI</h3>
                    </div>
                    <div>
                      <Label htmlFor="bniAccount" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Nomor Rekening
                      </Label>
                      <Input
                        id="bniAccount"
                        type="text"
                        value={settings.bniAccount || ''}
                        onChange={(e) => setSettings({ ...settings, bniAccount: e.target.value })}
                        placeholder="Contoh: 1234567890"
                        className="border-2 border-orange-200"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bniName" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Atas Nama
                      </Label>
                      <Input
                        id="bniName"
                        type="text"
                        value={settings.bniName || ''}
                        onChange={(e) => setSettings({ ...settings, bniName: e.target.value })}
                        placeholder="Nama pemilik rekening"
                        className="border-2 border-orange-200"
                      />
                    </div>
                  </div>

                  {/* Mandiri */}
                  <div className="space-y-4 p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-xs">MANDIRI</span>
                      </div>
                      <h3 className="font-bold text-gray-800">Bank Mandiri</h3>
                    </div>
                    <div>
                      <Label htmlFor="mandiriAccount" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Nomor Rekening
                      </Label>
                      <Input
                        id="mandiriAccount"
                        type="text"
                        value={settings.mandiriAccount || ''}
                        onChange={(e) => setSettings({ ...settings, mandiriAccount: e.target.value })}
                        placeholder="Contoh: 1234567890"
                        className="border-2 border-yellow-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="mandiriName" className="text-sm font-semibold text-gray-700 mb-2 block">
                        Atas Nama
                      </Label>
                      <Input
                        id="mandiriName"
                        type="text"
                        value={settings.mandiriName || ''}
                        onChange={(e) => setSettings({ ...settings, mandiriName: e.target.value })}
                        placeholder="Nama pemilik rekening"
                        className="border-2 border-yellow-300"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Save Button */}
          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold px-8 py-6 text-lg"
            >
              <Save className="w-5 h-5 mr-2" />
              {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
