import { NextResponse } from 'next/server';
import { AdController } from '@/controllers/controllers';

export function GET(req) {
  const cat = new URL(req.url).searchParams.get('cat');
  return NextResponse.json(AdController.list(cat));
}
