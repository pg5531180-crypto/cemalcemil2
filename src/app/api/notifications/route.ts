import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get all notifications, ordered by most recent
    const notifications = await db.$queryRaw`
      SELECT * FROM Notification
      ORDER BY createdAt DESC
      LIMIT 20
    ` as any[];

    // Convert BigInt to Number to avoid serialization errors
    const serializedNotifications = notifications.map((notif) => ({
      ...notif,
      id: String(notif.id),
      orderId: notif.orderId ? String(notif.orderId) : null,
      read: Boolean(notif.read),
    }));

    // Count unread notifications - use Prisma client to avoid BigInt issues
    const unreadCount = await db.notification.count({
      where: { read: false }
    });

    return NextResponse.json({
      notifications: serializedNotifications,
      unreadCount: Number(unreadCount),
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    // If table doesn't exist yet, return empty array
    return NextResponse.json({
      notifications: [],
      unreadCount: 0,
    });
  }
}
