/**
 * OpenAI Realtime API (GA) Configuration for Cap Voice AI
 *
 * Centralizes model selection (with resilient fallback), voice settings,
 * system prompt, and function tool definitions so both the unified WebRTC
 * SDP proxy (/api/realtime/session) and client secret endpoint (/api/realtime-token)
 * stay 100% in sync.
 */

import { getCapSystemPrompt } from '@/lib/ultravox/prompts';

export const CAP_REALTIME_VOICE = process.env.OPENAI_REALTIME_VOICE?.trim() || 'cedar';
export const CAP_FALLBACK_VOICE = 'ash';

/**
 * Ordered model preference list.
 * Starts with OpenAI's flagship reasoning-capable speech-to-speech model
 * (gpt-realtime-2.1) and falls back cleanly if an account tier hasn't
 * enabled a specific snapshot yet.
 */
export const REALTIME_MODEL_CANDIDATES: string[] = Array.from(
  new Set(
    [
      process.env.OPENAI_REALTIME_MODEL?.trim(),
      'gpt-realtime-2.1',
      'gpt-realtime-1.5',
      'gpt-realtime',
      'gpt-realtime-2.1-mini',
      'gpt-4o-realtime-preview',
    ].filter((m): m is string => Boolean(m && m.length > 0))
  )
);

export interface OpenAIRealtimeFunctionTool {
  type: 'function';
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required: string[];
  };
}

/**
 * Cap's 4 live backend tools in OpenAI Realtime GA function schema.
 * Executed client-side over our own authenticated Next.js API routes
 * when OpenAI emits `response.function_call_arguments.done`.
 */
export function getCapOpenAITools(): OpenAIRealtimeFunctionTool[] {
  return [
    {
      type: 'function',
      name: 'searchKnowledgeBase',
      description:
        'Optional fallback lookup for niche or unusual lending guidelines NOT already covered in your instructions. Do NOT call this for standard DSCR, Cash-Out, Fix & Flip, Bridge, Portfolio, or Notice of Default Equity Rescue questions—answer those immediately in one smooth flow.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Search query (e.g., "620 credit score requirements", "Airbnb DSCR loans", "portfolio loan rates", "equity rescue")',
          },
          topK: {
            type: 'number',
            description: 'Number of results to return (default: 3)',
          },
        },
        required: ['query'],
      },
    },
    {
      type: 'function',
      name: 'perplexitySearch',
      description:
        'REQUIRED when user mentions ANY property address! Immediately call this to get property details: listing price, bedrooms, bathrooms, square feet, rental comps, and market value. Also use for market research questions. Do not ask follow-up questions before calling this.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'For property addresses: "Property details for [FULL ADDRESS] listing price bedrooms bathrooms square feet rental comps market value". For market questions: "rental rates in [city] for [property type]"',
          },
        },
        required: ['query'],
      },
    },
    {
      type: 'function',
      name: 'analyzeDeal',
      description:
        'Analyze an investment property deal with comprehensive DSCR calculation, cash flow analysis, and ROI projections. Use when you have property numbers: purchase price, monthly rent, and down payment.',
      parameters: {
        type: 'object',
        properties: {
          purchasePrice: {
            type: 'number',
            description: 'Property purchase price in dollars (plain number, e.g. 500000)',
          },
          monthlyRent: {
            type: 'number',
            description: 'Expected monthly rental income in dollars (plain number, e.g. 3500)',
          },
          downPaymentPercent: {
            type: 'number',
            description: 'Down payment percentage (e.g. 25 for 25%)',
          },
          interestRate: {
            type: 'number',
            description: 'Annual interest rate percentage (default: 5.99)',
          },
          loanTermYears: {
            type: 'number',
            description: 'Loan term in years (default: 30)',
          },
        },
        required: ['purchasePrice', 'monthlyRent', 'downPaymentPercent'],
      },
    },
    {
      type: 'function',
      name: 'capture_lead_information',
      description:
        'Capture lead information when a caller wants a quote, pre-approval, equity rescue review, or broker callback. Ask ONE QUESTION AT A TIME for name, phone, email (optional if they prefer phone-only), propertyType, and loanAmount. Never block submission if the caller skips email—name + phone is enough to submit immediately! Always include propertyAddress whenever mentioned so our senior underwriting desk gets the full dossier.',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Full name of the applicant or property owner',
          },
          phone: {
            type: 'string',
            description: 'Phone number (any format accepted)',
          },
          email: {
            type: 'string',
            description: 'Email address (optional if caller prefers phone-only callback)',
          },
          propertyType: {
            type: 'string',
            description:
              'Property type: single_family, condo, townhouse, multi_family, commercial, or owner_occupied',
          },
          loanAmount: {
            type: 'number',
            description:
              'Loan amount requested in dollars as a plain number (e.g., 400000 for $400k, 1500000 for $1.5M)',
          },
          creditScore: {
            type: 'number',
            description: 'Approximate credit score if shared (e.g. 720)',
          },
          propertyAddress: {
            type: 'string',
            description: 'Full property street address and city if mentioned',
          },
          propertyValue: {
            type: 'number',
            description: 'Estimated property value or purchase price in dollars if known',
          },
          notes: {
            type: 'string',
            description: 'Concise summary of the caller scenario, goals, or urgency',
          },
        },
        required: ['name', 'phone'],
      },
    },
  ];
}

/**
 * Builds the GA OpenAI Realtime session configuration object.
 */
export function buildCapRealtimeSessionConfig(model: string, voice: string = CAP_REALTIME_VOICE) {
  const supportsReasoningEffort = model.startsWith('gpt-realtime-2');

  return {
    type: 'realtime' as const,
    model,
    instructions: getCapSystemPrompt(),
    ...(supportsReasoningEffort
      ? {
          reasoning: {
            effort: 'low' as const,
          },
        }
      : {}),
    audio: {
      input: {
        noise_reduction: {
          type: 'far_field' as const,
        },
        transcription: {
          model: 'gpt-4o-mini-transcribe',
        },
        turn_detection: {
          type: 'server_vad' as const,
          threshold: 0.8,
          prefix_padding_ms: 350,
          silence_duration_ms: 650,
          create_response: true,
          interrupt_response: false,
        },
      },
      output: {
        voice,
        speed: 1.08,
      },
    },
    tools: getCapOpenAITools(),
    tool_choice: 'auto' as const,
  };
}

/**
 * Inspects an OpenAI error response to decide whether we should retry
 * with a fallback model or fallback voice.
 */
export function classifyRealtimeFallback(
  status: number,
  errorText: string
): { retryModel: boolean; retryVoice: boolean } {
  const lower = errorText.toLowerCase();

  // Never retry auth or quota failures across models
  if (status === 401 || status === 429) {
    return { retryModel: false, retryVoice: false };
  }

  const mentionsVoice =
    lower.includes('voice') &&
    (lower.includes('invalid') ||
      lower.includes('unsupported') ||
      lower.includes('not supported') ||
      lower.includes('enum'));

  const mentionsModel =
    status === 404 ||
    lower.includes('model') ||
    lower.includes('does not exist') ||
    lower.includes('not found') ||
    lower.includes('not have access') ||
    lower.includes('invalid_model');

  return {
    retryModel: mentionsModel,
    retryVoice: mentionsVoice,
  };
}
