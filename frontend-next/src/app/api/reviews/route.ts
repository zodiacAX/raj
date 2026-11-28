import { NextRequest, NextResponse } from 'next/server';

interface ReviewRecord {
  id: string | number;
  name: string;
  rating: number;
  review: string;
  created_at: string;
}

const MAX_NAME_LENGTH = 80;
const MAX_REVIEW_LENGTH = 1000;

const globalStore = globalThis as typeof globalThis & {
  __mcsReviewsFallback?: ReviewRecord[];
};

function getMemoryReviews(): ReviewRecord[] {
  if (!globalStore.__mcsReviewsFallback) {
    globalStore.__mcsReviewsFallback = [];
  }
  return globalStore.__mcsReviewsFallback;
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
  if (!url.startsWith('https://') || !anonKey) return null;
  return { url, anonKey };
}

export async function GET(req: NextRequest) {
  const sb = getSupabaseConfig();

  try {
    let rows: ReviewRecord[] = [];

    if (sb) {
      const upstream = await fetch(
        `${sb.url}/rest/v1/mcs_reviews?select=id,name,rating,review,created_at&order=created_at.desc&limit=1000`,
        {
          headers: {
            apikey: sb.anonKey,
            Authorization: `Bearer ${sb.anonKey}`,
            Accept: 'application/json',
          },
          cache: 'no-store',
        }
      );

      if (!upstream.ok) {
        return NextResponse.json(
          { error: 'Reviews could not be loaded right now.' },
          { status: 502 }
        );
      }
      rows = (await upstream.json()) as ReviewRecord[];
    } else {
      rows = getMemoryReviews();
    }

    const count = rows.length;
    const average =
      count > 0
        ? Number((rows.reduce((sum, row) => sum + Number(row.rating || 0), 0) / count).toFixed(2))
        : 0;

    const rawLimit = Number(req.nextUrl.searchParams.get('limit'));
    const rawOffset = Number(req.nextUrl.searchParams.get('offset'));
    const hasLimit = Number.isInteger(rawLimit) && rawLimit > 0;
    const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
    const slicedReviews = hasLimit
      ? rows.slice(offset, offset + Math.min(rawLimit, 200))
      : rows;

    return NextResponse.json(
      {
        reviews: slicedReviews,
        count,
        average,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=15' },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to load reviews right now.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot) {
    return NextResponse.json(
      { ok: true, message: 'Thank you! Your review has been published.' },
      { status: 200 }
    );
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const review = typeof body.review === 'string' ? body.review.trim() : '';
  const rating = Number(body.rating);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: 'Please select a star rating between 1 and 5.' },
      { status: 400 }
    );
  }
  if (!name || name.length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { error: 'Please enter a valid name (up to 80 characters).' },
      { status: 400 }
    );
  }
  if (!review || review.length > MAX_REVIEW_LENGTH) {
    return NextResponse.json(
      { error: 'Please enter a valid review (up to 1000 characters).' },
      { status: 400 }
    );
  }

  const sb = getSupabaseConfig();
  try {
    if (sb) {
      const upstream = await fetch(`${sb.url}/rest/v1/mcs_reviews`, {
        method: 'POST',
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${sb.anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ name, rating, review }),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          { error: 'Please check Supabase permissions and try again.' },
          { status: 502 }
        );
      }
    } else {
      const memory = getMemoryReviews();
      memory.unshift({
        id: crypto.randomUUID(),
        name,
        rating,
        review,
        created_at: new Date().toISOString(),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        message: 'Thank you! Your review has been published.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Network error while saving review. Please try again.' },
      { status: 500 }
    );
  }
}
