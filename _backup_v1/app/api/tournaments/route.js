import { NextResponse } from 'next/server';
import { TournamentController } from '@/controllers/controllers';

export function GET() {
  return NextResponse.json(TournamentController.list());
}
