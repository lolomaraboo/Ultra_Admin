import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUser } from '@/lib/auth/users';
import { verifyPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Get user from storage
    const user = await getUser(username);
    if (!user) {
      // Same error message as invalid password to prevent username enumeration
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create session
    const sessionId = await createSession(user.username);

    // Set HTTP-only cookie using Next.js cookies API
    // secure: false for localhost (SSH tunnel doesn't need HTTPS)
    // httpOnly: true prevents XSS access to session cookie
    // sameSite: 'lax' prevents CSRF while allowing normal navigation
    // maxAge: 7 days in seconds
    const cookieStore = await cookies();
    cookieStore.set('sessionId', sessionId, {
      httpOnly: true,
      secure: false,  // localhost via SSH tunnel
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,  // 7 days
      path: '/'
    });

    return NextResponse.json(
      { success: true, username: user.username },
      { status: 200 }
    );

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
