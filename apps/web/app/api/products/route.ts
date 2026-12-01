import { NextRequest, NextResponse } from 'next/server';
import { productQuerySchema } from '@bunlo/shared';
import { serverDb } from '@/lib/server/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = {
      category: searchParams.get('category') || undefined,
      limit: searchParams.get('limit') || undefined,
      offset: searchParams.get('offset') || undefined,
    };

    const parsed = productQuerySchema.safeParse(queryParams);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const { category, limit, offset } = parsed.data;
    const products = await serverDb.getProducts(category, limit, offset);

    return NextResponse.json(
      {
        success: true,
        data: products,
        meta: {
          limit,
          offset,
          count: products.length,
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching catalog products:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve product catalog',
      },
      { status: 500 }
    );
  }
}
