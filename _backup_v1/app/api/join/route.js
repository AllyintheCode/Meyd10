import { NextResponse } from 'next/server';
import { UserController } from '@/controllers/controllers';

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const r = UserController.register(body);
  return NextResponse.json(r.ok ? { user: r.user } : { error: r.error }, { status: r.status });
}
