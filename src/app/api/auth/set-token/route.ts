
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: 'Token requerido' },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ success: true });
    
    // Establecer cookie con HttpOnly para máxima seguridad
    const isProduction = process.env.NODE_ENV === 'production';
    response.cookies.set('auth_token', token, {
      httpOnly: true, // Previene acceso desde JavaScript
      secure: isProduction, // Solo HTTPS en producción
      sameSite: 'strict', // Previene CSRF
      maxAge: 7200, // 2 horas
      path: '/',
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al establecer cookie' },
      { status: 500 }
    );
  }
}
