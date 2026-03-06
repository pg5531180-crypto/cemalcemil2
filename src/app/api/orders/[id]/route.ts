import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const WHATSAPP_BUSINESS_NUMBER = process.env.WHATSAPP_BUSINESS_NUMBER || '6281234567890';

const getStatusMessage = (status: string, order: any): string => {
  const customerName = order.customerName;
  const orderId = order.id.slice(-8).toUpperCase();
  const totalAmount = order.totalAmount.toLocaleString('id-ID');
  const itemsList = order.items
    .map((item: any) => `• ${item.product.name} x${item.quantity}`)
    .join('\n');

  switch (status) {
    case 'verified':
      return `Halo ${customerName}! 🎉

Pembayaran Anda sudah diverifikasi!

📋 *Detail Pesanan #${orderId}*
${itemsList}

💰 Total: Rp ${totalAmount}

Pesanan Anda sedang dipersiapkan. Kami akan menginformasikan ketika pesanan dikirim.

Terima kasih telah berbelanja di CemalCemil! 🍔`;

    case 'processing':
      return `Halo ${customerName}! 👨‍🍳

Pesanan Anda sedang diproses!

📋 *Detail Pesanan #${orderId}*
${itemsList}

💰 Total: Rp ${totalAmount}

Pesanan Anda sedang disiapkan dengan hati-hati. Kami akan segera mengirimkannya.

Terima kasih telah berbelanja di CemalCemil! 🍔`;

    case 'completed':
      return `Halo ${customerName}! 🎊

Pesanan Anda telah dikirim!

📋 *Detail Pesanan #${orderId}*
${itemsList}

💰 Total: Rp ${totalAmount}

📍 Pengiriman ke: ${order.customerAddress}

Kurir sedang dalam perjalanan menuju lokasi Anda. Mohon siapkan pembayaran ongkir Rp ${order.shippingCost.toLocaleString('id-ID')}

Terima kasih telah berbelanja di CemalCemil! 🍔`;

    case 'cancelled':
      return `Halo ${customerName}! ❌

Mohon maaf, pesanan Anda dibatalkan.

📋 *Detail Pesanan #${orderId}*
${itemsList}

💰 Total: Rp ${totalAmount}

Jika ada pertanyaan, silakan hubungi kami melalui WhatsApp.

Terima kasih!`;

    default:
      return '';
  }
};

const sendWhatsAppMessage = async (phoneNumber: string, message: string) => {
  try {
    // Format phone number (ensure it starts with 62 for Indonesia)
    let formattedPhone = phoneNumber.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '62' + formattedPhone.slice(1);
    }

    const waUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    
    // Note: In production, you should use WhatsApp Business API
    // For now, we'll return the URL that admin can use
    return { success: true, url: waUrl };
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return { success: false, error };
  }
};

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await request.json();

    // Get order details before updating
    const existingOrder = await db.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan' },
        { status: 404 }
      );
    }

    // Update order status
    const order = await db.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Send WhatsApp notification
    const message = getStatusMessage(status, order);
    if (message) {
      const waResult = await sendWhatsAppMessage(order.customerPhone, message);
      
      return NextResponse.json({
        order,
        whatsappSent: waResult.success,
        whatsappUrl: waResult.url,
      });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Gagal update pesanan' },
      { status: 500 }
    );
  }
}
