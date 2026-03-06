import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST - Create new product
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, price, description, image, stock, category } = body;

    // Validation
    if (!name || !price || !description || !image || !category) {
      return NextResponse.json(
        { error: 'Semua field diperlukan' },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        name,
        price: Number(price),
        description,
        image,
        stock: Number(stock) || 0,
        category,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Gagal membuat produk' },
      { status: 500 }
    );
  }
}

// GET - Get all products
export async function GET() {
  try {
    const products = await db.product.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data produk' },
      { status: 500 }
    );
  }
}
