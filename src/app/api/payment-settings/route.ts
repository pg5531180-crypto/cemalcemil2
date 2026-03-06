import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch payment settings
export async function GET() {
  try {
    // Get the first (and only) payment settings record
    let settings = await db.paymentSettings.findFirst();

    // If no settings exist, create default settings
    if (!settings) {
      settings = await db.paymentSettings.create({
        data: {},
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching payment settings:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil pengaturan pembayaran' },
      { status: 500 }
    );
  }
}

// POST - Update payment settings
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      qrisImage,
      bcaAccount,
      bcaName,
      bniAccount,
      bniName,
      mandiriAccount,
      mandiriName,
      accountName,
    } = body;

    // Get existing settings
    let settings = await db.paymentSettings.findFirst();

    if (!settings) {
      // Create new settings if none exist
      settings = await db.paymentSettings.create({
        data: {
          qrisImage,
          bcaAccount,
          bcaName,
          bniAccount,
          bniName,
          mandiriAccount,
          mandiriName,
          accountName,
        },
      });
    } else {
      // Update existing settings
      settings = await db.paymentSettings.update({
        where: { id: settings.id },
        data: {
          qrisImage,
          bcaAccount,
          bcaName,
          bniAccount,
          bniName,
          mandiriAccount,
          mandiriName,
          accountName,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error updating payment settings:', error);
    return NextResponse.json(
      { error: 'Gagal mengupdate pengaturan pembayaran' },
      { status: 500 }
    );
  }
}
