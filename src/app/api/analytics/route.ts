import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period') || 'today'; // today, week, month

    let startDate: Date;
    const now = new Date();

    if (period === 'today') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'week') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    } else {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    }

    // Get completed orders in the period
    const orders = await db.order.findMany({
      where: {
        status: 'completed',
        createdAt: {
          gte: startDate,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Calculate total revenue
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Calculate total orders
    const totalOrders = orders.length;

    // Get top selling products
    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>();

    orders.forEach(order => {
      order.items.forEach(item => {
        const productName = item.product.name;
        const existing = productSales.get(productName);

        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.price * item.quantity;
        } else {
          productSales.set(productName, {
            name: productName,
            quantity: item.quantity,
            revenue: item.price * item.quantity,
          });
        }
      });
    });

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Get daily/weekly/monthly breakdown
    const breakdown: { date: string; orders: number; revenue: number }[] = [];

    if (period === 'today') {
      // Hourly breakdown for today
      for (let i = 0; i < 24; i++) {
        const hourStart = new Date(startDate);
        hourStart.setHours(i, 0, 0, 0);
        const hourEnd = new Date(startDate);
        hourEnd.setHours(i + 1, 0, 0, 0);

        const hourOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= hourStart && orderDate < hourEnd;
        });

        breakdown.push({
          date: `${i}:00`,
          orders: hourOrders.length,
          revenue: hourOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        });
      }
    } else if (period === 'week') {
      // Daily breakdown for week
      for (let i = 6; i >= 0; i--) {
        const dayStart = new Date(now);
        dayStart.setDate(now.getDate() - i);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayStart.getDate() + 1);

        const dayOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= dayStart && orderDate < dayEnd;
        });

        const dayName = dayStart.toLocaleDateString('id-ID', { weekday: 'short' });

        breakdown.push({
          date: dayName,
          orders: dayOrders.length,
          revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        });
      }
    } else {
      // Daily breakdown for month (last 30 days)
      for (let i = 29; i >= 0; i--) {
        const dayStart = new Date(now);
        dayStart.setDate(now.getDate() - i);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayStart.getDate() + 1);

        const dayOrders = orders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= dayStart && orderDate < dayEnd;
        });

        const dayName = dayStart.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

        breakdown.push({
          date: dayName,
          orders: dayOrders.length,
          revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        topProducts,
        breakdown,
        period,
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
