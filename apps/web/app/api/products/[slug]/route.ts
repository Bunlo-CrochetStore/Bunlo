import { NextRequest, NextResponse } from 'next/server';
import { serverDb } from '@/lib/server/supabase';

interface RouteParams {
  params: Promise<{
    slug: string;
  }>;
}

export async function GET(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { slug } = await params;

    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Valid product slug is required',
        },
        { status: 400 }
      );
    }

    const product = await serverDb.getProductBySlug(slug.trim());
    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: `Product with slug '${slug}' not found`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: product,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve product details',
      },
      { status: 500 }
    );
  }
}
