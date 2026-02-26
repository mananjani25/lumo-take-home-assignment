import { NextResponse } from 'next/server';
import actors from '@/data/actors.json';

export async function GET() {
  return NextResponse.json(actors);
}
