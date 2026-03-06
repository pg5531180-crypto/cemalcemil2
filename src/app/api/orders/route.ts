import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const customerName = formData.get('customerName') as string;
    const customerPhone = formData.get('customerPhone') as string;
    const customerAddress = formData.get('customerAddress') as string;
    const distanceStr = formData.get('distance') as string;
    const shippingCostStr = formData.get('shippingCost') as string;
    const totalAmountStr = formData.get('totalAmount') as string;
    const paymentMethod = formData.get('paymentMethod') as string;
    const itemsJson = formData.get('items') as string;
    const paymentProof = formData.get('paymentProof') as File | null;

    console.log('📦 Order data received:', {
      customerName,
      customerPhone,
      customerAddress,
      distance: distanceStr,
      shippingCost: shippingCostStr,
      totalAmount: totalAmountStr,
      paymentMethod,
      hasPaymentProof: !!paymentProof,
    });

    // Validate required fields
    if (!customerName || !customerPhone || !customerAddress || !itemsJson || !paymentMethod) {
      console.error('❌ Missing required fields');
      return NextResponse.json(
        { error: 'Data tidak lengkap. Mohon lengkapi semua field.' },
        { status: 400 }
      );
    }

    // Parse and validate numeric fields
    const distance = parseFloat(distanceStr);
    const shippingCost = parseInt(shippingCostStr, 10);
    const totalAmount = parseInt(totalAmountStr, 10);

    if (isNaN(distance) || isNaN(shippingCost) || isNaN(totalAmount)) {
      console.error('❌ Invalid numeric values');
      return NextResponse.json(
        { error: 'Data numerik tidak valid' },
        { status: 400 }
      );
    }

    // Parse items
    let items;
    try {
      items = JSON.parse(itemsJson);
      console.log('📋 Parsed items:', items);
    } catch (error) {
      console.error('❌ Failed to parse items:', error);
      return NextResponse.json(
        { error: 'Format data item tidak valid' },
        { status: 400 }
      );
    }

    // Handle payment proof upload
    let paymentProofPath = null;
    if (paymentProof) {
      try {
        const bytes = await paymentProof.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create upload directory if it doesn't exist
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        await mkdir(uploadDir, { recursive: true });
        
        // Generate a safe filename
        const timestamp = Date.now();
        const ext = paymentProof.name.split('.').pop() || 'png';
        const safeFilename = `proof_${timestamp}.${ext}`;
        
        const filepath = path.join(uploadDir, safeFilename);
        await writeFile(filepath, buffer);

        paymentProofPath = `/uploads/${safeFilename}`;
        console.log('✅ Payment proof uploaded:', paymentProofPath);
      } catch (error) {
        console.error('❌ Failed to upload payment proof:', error);
        return NextResponse.json(
          { error: 'Gagal upload bukti pembayaran' },
          { status: 500 }
        );
      }
    }

    // Create order with proper type structure
    console.log('🚀 Creating order...');

    const order = await db.order.create({
      data: {
        customerName,
        customerPhone,
        customerAddress,
        distance: distance,
        shippingCost: shippingCost,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        paymentProof: paymentProofPath,
        status: 'pending',
        items: {
          create: items.map((item: any) => ({
            productId: String(item.productId),
            quantity: Number(item.quantity),
            price: Number(item.price),
          })),
        },
      },
      include: {
        items: true,
      },
    });

    console.log('✅ Order created successfully:', order.id);

    // Create notification for new order
    try {
      await db.notification.create({
        data: {
          type: 'new_order',
          title: 'Pesanan Baru',
          message: `Pesanan baru dari ${customerName} - Rp ${totalAmount.toLocaleString('id-ID')}`,
          orderId: order.id,
          read: false,
        },
      });
      console.log('✅ Notification created successfully for order:', order.id);
    } catch (notifError) {
      console.error('⚠️ Failed to create notification:', notifError);
      // Continue even if notification fails
    }

    // Update product stock
    for (const item of items) {
      await db.product.update({
        where: { id: String(item.productId) },
        data: {
          stock: {
            decrement: Number(item.quantity),
          },
        },
      });
    }

    console.log('✅ Stock updated');

    return NextResponse.json({ 
      success: true, 
      order: {
        ...order,
        items: order.items.map(item => ({
          ...item,
          product: undefined, // Don't send full product in response
        }))
      } 
    }, { status: 201 });
    
  } catch (error: any) {
    console.error('❌ Error creating order:', error);
    
    // Get detailed error message
    let errorMessage = 'Gagal membuat pesanan';
    let errorDetails = '';
    
    if (error.code) {
      errorDetails += `Code: ${error.code}\n`;
    }
    
    if (error.message) {
      errorDetails += `Message: ${error.message}\n`;
    }
    
    if (error.meta) {
      errorDetails += `Meta: ${JSON.stringify(error.meta, null, 2)}\n`;
    }
    
    console.error('Error details:', errorDetails);
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = await db.order.findMany({
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil pesanan' },
      { status: 500 }
    );
  }
}
