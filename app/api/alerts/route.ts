import { NextResponse } from 'next/server';
import alerts from '@/data/alerts.json';

export async function GET() {
  return NextResponse.json(alerts);
}

export async function PATCH(request: Request) {
  const { alert_id, acknowledged } = await request.json();
  // In a real app, this would update the database
  return NextResponse.json({ 
    success: true, 
    alert_id, 
    acknowledged 
  });
}
