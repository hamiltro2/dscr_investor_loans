/**
 * OpenAI Realtime API (GA) Unified WebRTC Session Endpoint
 *
 * Implements the official OpenAI Realtime GA unified interface:
 * Browser sends local WebRTC SDP offer -> Server attaches Cap's full system
 * prompt, tools, and voice config -> Server POSTs multipart FormData to
 * `https://api.openai.com/v1/realtime/calls` using server-side OPENAI_API_KEY
 * -> Returns OpenAI's SDP answer directly to the browser.
 *
 * Security:
 * - OPENAI_API_KEY never leaves the server
 * - No ephemeral token exposed to client JS
 * - Automatic model & voice fallback chain across OpenAI Realtime GA models
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  REALTIME_MODEL_CANDIDATES,
  CAP_REALTIME_VOICE,
  CAP_FALLBACK_VOICE,
  buildCapRealtimeSessionConfig,
  classifyRealtimeFallback,
} from '@/lib/openai-realtime/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/realtime/session
 * Lightweight capability/health check (never exposes secrets).
 */
export async function GET() {
  const configured = Boolean(process.env.OPENAI_API_KEY?.trim());
  return NextResponse.json(
    {
      ok: configured,
      provider: 'openai-realtime-ga',
      transport: 'webrtc',
      preferredModel: REALTIME_MODEL_CANDIDATES[0],
      voice: CAP_REALTIME_VOICE,
      configured,
    },
    {
      status: configured ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}

/**
 * POST /api/realtime/session
 * Accepts WebRTC SDP offer as `Content-Type: application/sdp` or JSON `{ sdp }`.
 * Exchanges it with OpenAI `/v1/realtime/calls` and returns `application/sdp`.
 */
export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    console.error('[Realtime Session] Missing OPENAI_API_KEY');
    return NextResponse.json(
      { error: 'OpenAI Realtime voice is not configured on the server.' },
      { status: 500 }
    );
  }

  try {
    const contentType = (req.headers.get('content-type') || '').toLowerCase();
    let sdpOffer = '';
    let requestedVoice = CAP_REALTIME_VOICE;

    if (contentType.includes('application/json')) {
      const body = await req.json().catch(() => ({}));
      sdpOffer = typeof body?.sdp === 'string' ? body.sdp : '';
      if (typeof body?.voice === 'string' && body.voice.trim()) {
        requestedVoice = body.voice.trim();
      }
    } else {
      sdpOffer = await req.text();
    }

    if (!sdpOffer || !sdpOffer.trim().startsWith('v=')) {
      return NextResponse.json(
        {
          error: 'Valid WebRTC SDP offer is required (expected SDP starting with "v=").',
        },
        { status: 400 }
      );
    }

    let lastStatus = 502;
    let lastError = 'Unknown OpenAI Realtime error';
    let currentVoice = requestedVoice;

    for (const model of REALTIME_MODEL_CANDIDATES) {
      // Allow up to 2 attempts per model (primary voice, then fallback voice if voice rejected)
      const voicesToTry =
        currentVoice === CAP_FALLBACK_VOICE
          ? [currentVoice]
          : [currentVoice, CAP_FALLBACK_VOICE];

      for (const voice of voicesToTry) {
        const sessionConfig = buildCapRealtimeSessionConfig(model, voice);
        const formData = new FormData();
        formData.set('sdp', sdpOffer);
        formData.set('session', JSON.stringify(sessionConfig));

        const upstream = await fetch('https://api.openai.com/v1/realtime/calls', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          body: formData,
        });

        if (upstream.ok) {
          const answerSdp = await upstream.text();
          const callLocation = upstream.headers.get('location') || '';
          console.log(
            `[Realtime Session] WebRTC call established (model=${model}, voice=${voice})`
          );

          return new NextResponse(answerSdp, {
            status: 201,
            headers: {
              'Content-Type': 'application/sdp',
              'Cache-Control': 'no-store',
              'X-Realtime-Model': model,
              'X-Realtime-Voice': voice,
              ...(callLocation ? { 'X-Realtime-Call-Location': callLocation } : {}),
            },
          });
        }

        const errorText = await upstream.text();
        lastStatus = upstream.status;
        lastError = errorText;

        console.warn(
          `[Realtime Session] Attempt failed (model=${model}, voice=${voice}, status=${upstream.status}): ${errorText.slice(0, 300)}`
        );

        const { retryModel, retryVoice } = classifyRealtimeFallback(upstream.status, errorText);

        if (retryVoice && voice !== CAP_FALLBACK_VOICE) {
          currentVoice = CAP_FALLBACK_VOICE;
          continue; // Retry same model with fallback voice
        }

        if (retryModel) {
          break; // Advance to next candidate model
        }

        // Non-fallback error (e.g., invalid SDP, 401 auth, 429 quota) -> return immediately
        return NextResponse.json(
          {
            error: 'OpenAI Realtime rejected the session request.',
            modelAttempted: model,
            status: upstream.status,
            details: errorText.slice(0, 600),
          },
          { status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Unable to establish OpenAI Realtime session across candidate models.',
        modelsAttempted: REALTIME_MODEL_CANDIDATES,
        details: lastError.slice(0, 600),
      },
      { status: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    console.error('[Realtime Session] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Internal server error creating Realtime session', message },
      { status: 500 }
    );
  }
}
