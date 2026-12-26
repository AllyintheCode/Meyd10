import { NextResponse } from 'next/server';
import { ArenaController } from '@/controllers/controllers';

export function GET() {
  return NextResponse.json(ArenaController.list());
}
