import { NextResponse } from 'next/server';
import zones from '@/data/zones.json';

export async function GET() {
  return NextResponse.json(zones);
}

export async function POST(request: Request) {
  const body = await request.json();
  // In a real app, this would save to a database
  // For now, we just return success
  return NextResponse.json({ success: true, zone: body });
}

export async function PUT(request: Request) {
  const body = await request.json();
  // In a real app, this would update the database
  return NextResponse.json({ success: true, zone: body });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const zoneId = searchParams.get('id');
  // In a real app, this would delete from database
  return NextResponse.json({ success: true, deletedId: zoneId });
}
