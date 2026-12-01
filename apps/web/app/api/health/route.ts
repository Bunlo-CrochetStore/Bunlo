import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      status: 'healthy',
      service: 'bunlo-storefront-api',
      platform: 'vercel-serverless',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
