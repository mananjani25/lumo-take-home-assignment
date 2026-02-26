import { NextResponse } from 'next/server';
import workOrders from '@/data/work_orders.json';

export async function GET() {
  return NextResponse.json(workOrders);
}
