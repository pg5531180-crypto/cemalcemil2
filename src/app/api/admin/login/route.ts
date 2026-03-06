import { NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';
import { compare } from 'bcryptjs';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';

// JWT Secret - In production, use environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production-min-32-chars';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const cookieStore = await cookies();

    // Simple validation
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username dan password diperlukan' },
        { status: 400 }
      );
    }

    // Rate limiting check (simple implementation)
    const attempts = cookieStore.get('login_attempts');
    const attemptsCount = attempts ? parseInt(attempts.value) : 0;

    if (attemptsCount >= 5) {
      return NextResponse.json(
        { error: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.' },
        { status: 429 }
      );
    }

    // Find admin in database
    const admin = await db.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      // Increment attempts
      cookieStore.set('login_attempts', String(attemptsCount + 1), {
        maxAge: 900, // 15 minutes
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      );
    }

    // Verify password (using bcrypt for hashed passwords)
    const isValidPassword = await compare(password, admin.password);

    if (!isValidPassword) {
      // Increment attempts
      cookieStore.set('login_attempts', String(attemptsCount + 1), {
        maxAge: 900,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      );
    }

    // Clear login attempts on successful login
    cookieStore.delete('login_attempts');

    // Generate JWT token
    const token = sign(
      { 
        id: admin.id, 
        username: admin.username,
        role: 'admin' 
      },
      JWT_SECRET,
      { expiresIn: '8h' } // Token expires in 8 hours
    );

    // Set httpOnly cookie
    cookieStore.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60, // 8 hours
      path: '/',
    });

    return NextResponse.json({
      success: true,
      message: 'Login berhasil',
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
      },
    });

  } catch (error) {
    console.error('Error during login:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// GET endpoint to check auth status
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_token');

    if (!token) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    const { verify } = await import('jsonwebtoken');
    
    try {
      const decoded = verify(token.value, JWT_SECRET) as {
        id: string;
        username: string;
        role: string;
      };

      if (decoded.role !== 'admin') {
        return NextResponse.json(
          { authenticated: false },
          { status: 403 }
        );
      }

      return NextResponse.json({
        authenticated: true,
        admin: {
          id: decoded.id,
          username: decoded.username,
        },
      });
    } catch (error) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Error checking auth:', error);
    return NextResponse.json(
      { authenticated: false },
      { status: 500 }
    );
  }
}
