import { NextRequest, NextResponse } from 'next/server';
import { createUser, hasUsers } from '@/lib/auth/users';

/**
 * One-time setup endpoint to create initial admin account
 *
 * Call this endpoint once to create the initial admin account.
 * Once a user exists, this endpoint becomes disabled to prevent
 * unauthorized account creation.
 *
 * Usage:
 * POST /api/auth/setup
 * Body: { "username": "admin", "password": "your-secure-password" }
 */
export async function POST(request: NextRequest) {
  try {
    // Check if users already exist
    const usersExist = await hasUsers();
    if (usersExist) {
      return NextResponse.json(
        { error: 'Already configured' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { username, password } = body;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Validate username length
    if (username.length < 3) {
      return NextResponse.json(
        { error: 'Username must be at least 3 characters' },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Create admin account
    await createUser(username, password);

    return NextResponse.json(
      {
        success: true,
        message: 'Admin account created successfully'
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
