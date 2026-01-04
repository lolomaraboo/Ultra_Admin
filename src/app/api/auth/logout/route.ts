import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deleteSession } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    // Get session ID from cookie
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('sessionId')?.value;

    // Delete session if it exists
    if (sessionId) {
      await deleteSession(sessionId);
    }

    // Clear cookie
    const response = NextResponse.json(
      { success: true },
      { status: 200 }
    );

    response.cookies.set('sessionId', '', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 0,  // Expire immediately
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
