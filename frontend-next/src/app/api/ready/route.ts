import { NextResponse } from 'next/server';

export async function GET() {
  const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
  const supabaseReady = supabaseUrl.startsWith('https://') && supabaseAnonKey.length > 0;
  const aiConfigured = Boolean((process.env.OPENAI_API_KEY ?? '').trim());

  return NextResponse.json(
    {
      status: 'ready',
      dependencies: {
        supabase: supabaseReady ? 'configured' : 'in-memory-fallback',
        ai: aiConfigured ? 'configured' : 'missing',
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
