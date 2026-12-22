import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function resolveUpstreamBase(): string {
  const raw =
    process.env.API_PROXY_TARGET ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4000/api/v1';
  const trimmed = raw.replace(/\/+$/, '');
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
}

async function forwardRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  if (!path || path.some((seg) => seg === '..' || seg.includes('\\'))) {
    return NextResponse.json({ message: 'Invalid proxy path' }, { status: 400 });
  }

  const upstreamUrl = `${resolveUpstreamBase()}/${path.join('/')}${req.nextUrl.search}`;

  const forwardHeaders = new Headers();
  const auth = req.headers.get('authorization');
  const contentType = req.headers.get('content-type');
  const accept = req.headers.get('accept');

  if (auth) forwardHeaders.set('authorization', auth);
  if (contentType) forwardHeaders.set('content-type', contentType);
  if (accept) forwardHeaders.set('accept', accept);

  const method = req.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(upstreamUrl, {
      method,
      headers: forwardHeaders,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: 'no-store',
    });

    const resHeaders = new Headers();
    const resType = upstream.headers.get('content-type');
    if (resType) resHeaders.set('content-type', resType);

    const payload = await upstream.arrayBuffer();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch (err) {
    const causeCode =
      err &&
      typeof err === 'object' &&
      'cause' in err &&
      err.cause &&
      typeof err.cause === 'object' &&
      'code' in err.cause
        ? String((err.cause as { code?: unknown }).code)
        : '';
    const detail = [
      err instanceof Error ? err.message : 'Upstream backend unreachable',
      causeCode,
    ]
      .filter(Boolean)
      .join(' — ');
    return NextResponse.json(
      { message: `Backend proxy error (${resolveUpstreamBase()}): ${detail}` },
      { status: 502 },
    );
  }
}

export const GET = forwardRequest;
export const POST = forwardRequest;
export const PUT = forwardRequest;
export const PATCH = forwardRequest;
export const DELETE = forwardRequest;
