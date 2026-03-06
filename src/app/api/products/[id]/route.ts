import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET single product
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await db.product.findUnique({
      where: { id },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT update product
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, price, description, image, stock, category, active } = body;

    // Build update data object
    const updateData: any = {};

    if (name) updateData.name = name;
    if (price) updateData.price = Number(price);
    if (description) updateData.description = description;
    if (image) updateData.image = image;
    if (stock !== undefined) updateData.stock = Number(stock);
    if (category) updateData.category = category;
    if (active !== undefined) updateData.active = active;

    // If only active is being updated
    if (Object.keys(updateData).length === 1 && 'active' in updateData) {
      const product = await db.product.update({
        where: { id },
        data: { active: updateData.active },
      });
      return NextResponse.json(product);
    }

    // Validate required fields for full update
    if (!updateData.name || !updateData.price || !updateData.description || !updateData.image || !updateData.category) {
      return NextResponse.json(
        { error: 'Semua field diperlukan' },
        { status: 400 }
      );
    }

    const product = await db.product.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Gagal mengupdate produk' },
      { status: 500 }
    );
  }
}

// DELETE product
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('DELETE request received for product ID:', id, 'Type:', typeof id);

    // First check if product exists
    const product = await db.product.findUnique({
      where: { id },
    });

    if (!product) {
      console.log('Product not found with ID:', id);
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    console.log('Found product:', product.name, 'Deleting...');

    // Delete related order items first (cascade delete manually)
    await db.orderItem.deleteMany({
      where: { productId: id },
    });

    // Then delete the product
    await db.product.delete({
      where: { id },
    });

    console.log('Product deleted successfully');
    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
