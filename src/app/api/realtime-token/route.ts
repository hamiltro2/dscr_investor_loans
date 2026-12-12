/**
 * OpenAI Realtime API (GA) Ephemeral Client Secret Endpoint
 *
 * Calls `POST https://api.openai.com/v1/realtime/client_secrets` with Cap's
 * GA session configuration and resilient model fallback chain.
 *
 * Supports:
 * - POST /api/realtime-token -> returns short-lived ephemeral token (`ek_...`) + resolved model
 * - GET  /api/realtime-token?health=1 -> runs live upstream check against OpenAI
 *   and returns verified model/voice/session metadata WITHOUT exposing the token value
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

async function mintClientSecret(healthOnly: boolean) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: 'Missing OPENAI_API_KEY on server' },
      { status: 500 }
    );
  }

  let lastStatus = 502;
  let lastError = 'Unknown OpenAI Realtime error';
  let currentVoice = CAP_REALTIME_VOICE;

  for (const model of REALTIME_MODEL_CANDIDATES) {
    const voicesToTry =
      currentVoice === CAP_FALLBACK_VOICE
        ? [currentVoice]
        : [currentVoice, CAP_FALLBACK_VOICE];

    for (const voice of voicesToTry) {
      const sessionConfig = buildCapRealtimeSessionConfig(model, voice);

      const upstream = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expires_after: {
            anchor: 'created_at',
            seconds: 600,
          },
          session: sessionConfig,
        }),
      });

      if (upstream.ok) {
        const data = await upstream.json();
        const token: string | undefined = data.value || data.client_secret?.value;
        const expiresAt = data.expires_at || data.client_secret?.expires_at;
        const sessionId = data.session?.id || data.id || 'realtime_session';
        const resolvedModel = data.session?.model || model;
        const resolvedVoice = data.session?.audio?.output?.voice || voice;

        if (!token) {
          return NextResponse.json(
            { ok: false, error: 'OpenAI response did not contain a client secret' },
            { status: 500 }
          );
        }

        if (healthOnly) {
          return NextResponse.json(
            {
              ok: true,
              provider: 'openai-realtime-ga',
              model: resolvedModel,
              voice: resolvedVoice,
              session_id: sessionId,
              expires_at: expiresAt,
              token_prefix: `${token.slice(0, 6)}...`,
              tools_count: sessionConfig.tools.length,
            },
            { headers: { 'Cache-Control': 'no-store' } }
          );
        }

        return NextResponse.json(
          {
            ok: true,
            token,
            model: resolvedModel,
            voice: resolvedVoice,
            expires_at: expiresAt,
            session_id: sessionId,
          },
          { headers: { 'Cache-Control': 'no-store' } }
        );
      }

      const errorText = await upstream.text();
      lastStatus = upstream.status;
      lastError = errorText;

      console.warn(
        `[Realtime Token] Attempt failed (model=${model}, voice=${voice}, status=${upstream.status}): ${errorText.slice(0, 300)}`
      );

      const { retryModel, retryVoice } = classifyRealtimeFallback(upstream.status, errorText);

      if (retryVoice && voice !== CAP_FALLBACK_VOICE) {
        currentVoice = CAP_FALLBACK_VOICE;
        continue;
      }

      if (retryModel) {
        break;
      }

      return NextResponse.json(
        {
          ok: false,
          error: 'Failed to create OpenAI Realtime client secret',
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
      ok: false,
      error: 'Unable to mint OpenAI Realtime client secret across candidate models',
      modelsAttempted: REALTIME_MODEL_CANDIDATES,
      details: lastError.slice(0, 600),
    },
    { status: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502 }
  );
}

export async function GET(req: NextRequest) {
  try {
    const healthOnly = req.nextUrl.searchParams.get('health') === '1';
    return await mintClientSecret(healthOnly);
  } catch (error) {
    console.error('[Realtime Token] Unexpected GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to generate token' }, { status: 500 });
  }
}

export async function POST() {
  try {
    return await mintClientSecret(false);
  } catch (error) {
    console.error('[Realtime Token] Unexpected POST error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to generate token' }, { status: 500 });
  }
}
