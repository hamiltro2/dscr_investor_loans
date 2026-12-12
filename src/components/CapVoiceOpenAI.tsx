'use client';

/**
 * CapVoiceOpenAI - OpenAI Realtime GA WebRTC Voice Component
 *
 * Uses native browser WebRTC (`RTCPeerConnection` + `RTCDataChannel`) connected
 * through our unified server-side SDP proxy (`/api/realtime/session`) so
 * `OPENAI_API_KEY` never touches the browser.
 *
 * Capabilities:
 * - True sub-300ms full-duplex speech-to-speech with natural barge-in
 * - Hardware/OS echo cancellation + OpenAI server VAD turn detection
 * - Live bidirectional transcripts (user speech + streaming Cap audio transcript)
 * - Full Cap tool suite: searchKnowledgeBase, perplexitySearch, analyzeDeal,
 *   and capture_lead_information (with automatic Erol dossier dispatch)
 * - In-call quick text input (for effortlessly sending emails or street addresses)
 * - One-tap LeadCaptureModal fallback with full live transcript attached
 */

import { useState, useRef, useEffect, useCallback, FormEvent } from 'react';
import { LeadCaptureModal } from './LeadCaptureModal';
import {
  CapVoiceWaveIcon,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  CheckCircle,
  FileText,
  Sparkles,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from '@/components/icons';

interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: Date;
}

interface RealtimeServerEvent {
  type: string;
  event_id?: string;
  response_id?: string;
  item_id?: string;
  call_id?: string;
  name?: string;
  arguments?: string;
  delta?: string;
  transcript?: string;
  text?: string;
  error?: {
    message?: string;
    code?: string;
    type?: string;
  };
  response?: {
    id?: string;
    output?: Array<{
      type?: string;
      call_id?: string;
      name?: string;
      arguments?: string;
    }>;
  };
}

const TOOL_LABELS: Record<string, string> = {
  searchKnowledgeBase: 'Checking CBS lending guidelines...',
  perplexitySearch: 'Looking up live property details...',
  analyzeDeal: 'Running DSCR & cash-flow numbers...',
  capture_lead_information: 'Sending your file to underwriting...',
};

export function CapVoiceOpenAI() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCapSpeaking, setIsCapSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [activeToolLabel, setActiveToolLabel] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [quickText, setQuickText] = useState('');

  // Lead Capture Modal state
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [modalContext, setModalContext] = useState<string>('general');

  // WebRTC & DOM refs
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const transcriptRef = useRef<TranscriptMessage[]>([]);
  const handledCallIdsRef = useRef<Set<string>>(new Set());
  const greetingSentRef = useRef<boolean>(false);
  const intentionalDisconnectRef = useRef<boolean>(false);

  // Keep latest transcript accessible to async tool handlers
  useEffect(() => {
    transcriptRef.current = transcript;
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, activeToolLabel]);

  /**
   * Send a JSON client event over the `oai-events` WebRTC DataChannel.
   */
  const sendRealtimeEvent = useCallback((payload: Record<string, unknown>): boolean => {
    const dc = dcRef.current;
    if (!dc || dc.readyState !== 'open') {
      return false;
    }
    try {
      dc.send(JSON.stringify(payload));
      return true;
    } catch (err) {
      console.error('[CapVoiceOpenAI] Failed to send event:', err);
      return false;
    }
  }, []);

  /**
   * Append or update a transcript bubble cleanly without duplicates.
   */
  const appendOrUpdateAssistantTranscript = useCallback(
    (itemKey: string, textDelta: string, isFinal: boolean) => {
      setTranscript((prev) => {
        const idx = prev.findIndex((m) => m.id === itemKey);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            text: isFinal ? textDelta : updated[idx].text + textDelta,
          };
          return updated;
        }
        if (!textDelta.trim()) return prev;
        return [
          ...prev,
          {
            id: itemKey,
            role: 'assistant',
            text: textDelta,
            timestamp: new Date(),
          },
        ];
      });
    },
    []
  );

  /**
   * Execute Cap's backend tool endpoints and return output back to OpenAI Realtime.
   */
  const executeCapTool = useCallback(
    async (toolName: string, callId: string, rawArgs: string) => {
      if (!callId || handledCallIdsRef.current.has(callId)) {
        return;
      }
      handledCallIdsRef.current.add(callId);
      setActiveToolLabel(TOOL_LABELS[toolName] || 'Running live analysis...');

      let parsedArgs: Record<string, unknown> = {};
      try {
        parsedArgs = rawArgs ? JSON.parse(rawArgs) : {};
      } catch {
        parsedArgs = {};
      }

      let toolOutput: unknown;

      try {
        if (toolName === 'searchKnowledgeBase') {
          const res = await fetch('/api/knowledge-search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: String(parsedArgs.query || ''),
              topK: typeof parsedArgs.topK === 'number' ? parsedArgs.topK : 3,
            }),
          });
          toolOutput = await res.json();
        } else if (toolName === 'perplexitySearch') {
          const res = await fetch('/api/perplexity-search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: String(parsedArgs.query || ''),
            }),
          });
          toolOutput = await res.json();
        } else if (toolName === 'analyzeDeal') {
          const res = await fetch('/api/analyze-deal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(parsedArgs),
          });
          toolOutput = await res.json();
        } else if (toolName === 'capture_lead_information') {
          const fullTranscript = transcriptRef.current
            .filter((m) => m.role !== 'system')
            .map((m) => `${m.role === 'user' ? 'CALLER' : 'CAP'}: ${m.text}`)
            .join('\n');

          const res = await fetch('/api/voice/tools/capture-lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...parsedArgs,
              transcript: fullTranscript || undefined,
            }),
          });
          toolOutput = await res.json();

          if (res.ok) {
            setLeadCaptured(true);
            setTranscript((prev) => [
              ...prev,
              {
                id: `lead-saved-${Date.now()}`,
                role: 'system',
                text: 'Your scenario has been sent directly to Capital Bridge Solutions underwriting.',
                timestamp: new Date(),
              },
            ]);
          }
        } else {
          toolOutput = { error: `Unknown tool: ${toolName}` };
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Tool request failed';
        console.error(`[CapVoiceOpenAI] Tool "${toolName}" failed:`, err);
        toolOutput = { error: message };
      } finally {
        setActiveToolLabel(null);
      }

      // Send function call result back to OpenAI and trigger spoken response
      sendRealtimeEvent({
        type: 'conversation.item.create',
        item: {
          type: 'function_call_output',
          call_id: callId,
          output: JSON.stringify(toolOutput),
        },
      });
      sendRealtimeEvent({ type: 'response.create' });
    },
    [sendRealtimeEvent]
  );

  /**
   * Handle incoming JSON events from OpenAI over `oai-events`.
   */
  const handleRealtimeEvent = useCallback(
    (event: RealtimeServerEvent) => {
      switch (event.type) {
        case 'input_audio_buffer.speech_started':
          setIsUserSpeaking(true);
          setIsCapSpeaking(false);
          break;

        case 'input_audio_buffer.speech_stopped':
          setIsUserSpeaking(false);
          break;

        case 'conversation.item.input_audio_transcription.completed': {
          const spoken = (event.transcript || '').trim();
          if (spoken) {
            const id = event.item_id || `user-${Date.now()}`;
            setTranscript((prev) => {
              if (prev.some((m) => m.id === id)) return prev;
              return [
                ...prev,
                {
                  id,
                  role: 'user',
                  text: spoken,
                  timestamp: new Date(),
                },
              ];
            });
          }
          break;
        }

        // GA + legacy assistant streaming transcript events
        case 'response.output_audio_transcript.delta':
        case 'response.audio_transcript.delta': {
          const delta = event.delta || '';
          if (delta) {
            const key = event.response_id || event.item_id || 'cap-active';
            setIsCapSpeaking(true);
            appendOrUpdateAssistantTranscript(key, delta, false);
          }
          break;
        }

        case 'response.output_audio_transcript.done':
        case 'response.audio_transcript.done': {
          const finalText = (event.transcript || '').trim();
          if (finalText) {
            const key = event.response_id || event.item_id || `cap-${Date.now()}`;
            appendOrUpdateAssistantTranscript(key, finalText, true);
          }
          break;
        }

        case 'output_audio_buffer.started':
          setIsCapSpeaking(true);
          break;

        case 'output_audio_buffer.stopped':
        case 'output_audio_buffer.cleared':
          setIsCapSpeaking(false);
          break;

        case 'response.function_call_arguments.done': {
          if (event.name && event.call_id) {
            void executeCapTool(event.name, event.call_id, event.arguments || '{}');
          }
          break;
        }

        case 'response.done': {
          setIsCapSpeaking(false);
          // Safety net: catch any function_call emitted inside response.output
          const outputs = event.response?.output || [];
          for (const out of outputs) {
            if (out.type === 'function_call' && out.name && out.call_id) {
              void executeCapTool(out.name, out.call_id, out.arguments || '{}');
            }
          }
          break;
        }

        case 'error': {
          const code = event.error?.code || '';
          const msg = event.error?.message || 'Voice connection error';
          // Ignore harmless cancellation races during rapid barge-in
          if (
            code === 'response_cancel_not_active' ||
            msg.toLowerCase().includes('no active response')
          ) {
            break;
          }
          console.error('[CapVoiceOpenAI] Server error:', event.error);
          setError(msg);
          break;
        }

        default:
          break;
      }
    },
    [appendOrUpdateAssistantTranscript, executeCapTool]
  );

  /**
   * Cleanly tear down WebRTC peer connection, data channel, and microphone stream.
   */
  const cleanupResources = useCallback(() => {
    if (dcRef.current) {
      try {
        dcRef.current.close();
      } catch {
        // ignore
      }
      dcRef.current = null;
    }

    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // ignore
      }
      pcRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      localStreamRef.current = null;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }

    setIsConnected(false);
    setIsConnecting(false);
    setIsCapSpeaking(false);
    setIsUserSpeaking(false);
    setIsMuted(false);
    setActiveToolLabel(null);
    greetingSentRef.current = false;
  }, []);

  const disconnect = useCallback(() => {
    intentionalDisconnectRef.current = true;
    cleanupResources();
  }, [cleanupResources]);

  // Ensure hardware mic & WebRTC sockets are always released on unmount
  useEffect(() => {
    return () => {
      intentionalDisconnectRef.current = true;
      cleanupResources();
    };
  }, [cleanupResources]);

  /**
   * Establish live WebRTC session with OpenAI Realtime GA via `/api/realtime/session`.
   */
  const connect = async () => {
    if (isConnecting || isConnected) return;

    intentionalDisconnectRef.current = false;
    setIsConnecting(true);
    setError(null);
    handledCallIdsRef.current.clear();
    greetingSentRef.current = false;

    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          'Your browser does not support live microphone access here. Please use HTTPS or tap "Enter Info via Form".'
        );
      }

      // 1. Capture microphone with WebRTC hardware echo cancellation & noise suppression
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch (micErr: unknown) {
        const errName = micErr instanceof Error ? micErr.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          throw new Error(
            'Microphone access was blocked. Allow mic permission in your browser bar and try again.'
          );
        }
        if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          throw new Error(
            'No microphone was detected on this device. You can switch to Text Chat or tap "Enter Info via Form".'
          );
        }
        throw new Error('Could not access your microphone. Check audio settings and try again.');
      }

      localStreamRef.current = stream;

      // 2. Initialize WebRTC Peer Connection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // 3. Attach remote audio stream directly to DOM <audio> element
      pc.ontrack = (event) => {
        const audioEl = remoteAudioRef.current;
        if (audioEl && event.streams[0]) {
          audioEl.srcObject = event.streams[0];
          audioEl.play().catch((playErr) => {
            console.warn('[CapVoiceOpenAI] Audio autoplay retry:', playErr);
          });
        }
      };

      // 4. Add local microphone track(s)
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // 5. Monitor peer connection health
      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;
        if (state === 'failed' || state === 'disconnected') {
          if (!intentionalDisconnectRef.current) {
            setError('Voice connection dropped. Tap "Start Voice Call" to reconnect.');
            cleanupResources();
          }
        } else if (state === 'closed' && !intentionalDisconnectRef.current) {
          cleanupResources();
        }
      };

      // 6. Open OpenAI Realtime event data channel (`oai-events`)
      const dc = pc.createDataChannel('oai-events');
      dcRef.current = dc;

      dc.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);

        if (!greetingSentRef.current) {
          greetingSentRef.current = true;
          sendRealtimeEvent({
            type: 'response.create',
            response: {
              instructions:
                'Greet the caller warmly and concisely in 1 to 2 short sentences as Cap from Capital Bridge Solutions. Mention you help with DSCR loans, deal analysis, and equity rescue, and ask how you can help today.',
            },
          });
        }
      };

      dc.onmessage = (msgEvent) => {
        try {
          const parsed = JSON.parse(msgEvent.data) as RealtimeServerEvent;
          handleRealtimeEvent(parsed);
        } catch (parseErr) {
          console.error('[CapVoiceOpenAI] Failed to parse data channel event:', parseErr);
        }
      };

      dc.onerror = (dcErr) => {
        console.error('[CapVoiceOpenAI] DataChannel error:', dcErr);
      };

      dc.onclose = () => {
        if (!intentionalDisconnectRef.current) {
          cleanupResources();
        }
      };

      // 7. Create local SDP offer and allow brief ICE gathering for strict NATs
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      await new Promise<void>((resolve) => {
        if (pc.iceGatheringState === 'complete') {
          resolve();
          return;
        }
        const timeout = setTimeout(() => {
          pc.removeEventListener('icegatheringstatechange', onStateChange);
          resolve();
        }, 700);
        const onStateChange = () => {
          if (pc.iceGatheringState === 'complete') {
            clearTimeout(timeout);
            pc.removeEventListener('icegatheringstatechange', onStateChange);
            resolve();
          }
        };
        pc.addEventListener('icegatheringstatechange', onStateChange);
      });

      const localSdp = pc.localDescription?.sdp || offer.sdp;
      if (!localSdp) {
        throw new Error('Failed to generate local WebRTC offer.');
      }

      // 8. Exchange SDP through our secure server-side proxy
      const sdpResponse = await fetch('/api/realtime/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/sdp' },
        body: localSdp,
      });

      if (!sdpResponse.ok) {
        const errPayload = await sdpResponse.json().catch(() => ({}));
        throw new Error(
          errPayload.error || `Unable to start voice call (HTTP ${sdpResponse.status}).`
        );
      }

      const resolvedModel = sdpResponse.headers.get('X-Realtime-Model');
      if (resolvedModel) {
        setActiveModel(resolvedModel);
      }

      const answerSdp = await sdpResponse.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to start voice session.';
      console.error('[CapVoiceOpenAI] Connection failed:', err);
      setError(message);
      cleanupResources();
    }
  };

  /**
   * Toggle local microphone mute without disconnecting the call.
   */
  const toggleMute = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !isMuted;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
    setIsMuted(nextMuted);
    if (nextMuted) {
      setIsUserSpeaking(false);
    }
  };

  /**
   * Send typed text (e.g., email address or property address) directly into the live voice session.
   */
  const handleSendQuickText = (e: FormEvent) => {
    e.preventDefault();
    const text = quickText.trim();
    if (!text || !isConnected) return;

    const sent = sendRealtimeEvent({
      type: 'conversation.item.create',
      item: {
        type: 'message',
        role: 'user',
        content: [{ type: 'input_text', text }],
      },
    });

    if (sent) {
      sendRealtimeEvent({ type: 'response.create' });
      setTranscript((prev) => [
        ...prev,
        {
          id: `typed-${Date.now()}`,
          role: 'user',
          text,
          timestamp: new Date(),
        },
      ]);
      setQuickText('');
    }
  };

  /**
   * Handle successful LeadCaptureModal submission while on a voice call.
   */
  const handleLeadModalSuccess = (leadId: string) => {
    setShowLeadModal(false);
    setLeadCaptured(true);
    setTranscript((prev) => [
      ...prev,
      {
        id: `modal-saved-${Date.now()}`,
        role: 'system',
        text: `Details saved (Ref: ${leadId.slice(0, 8)}). Our senior underwriting desk has been notified.`,
        timestamp: new Date(),
      },
    ]);

    if (isConnected) {
      sendRealtimeEvent({
        type: 'conversation.item.create',
        item: {
          type: 'message',
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: 'I just submitted my contact and loan details through the on-screen form.',
            },
          ],
        },
      });
      sendRealtimeEvent({ type: 'response.create' });
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-[#070b14] text-slate-100">
        {/* Hidden remote WebRTC audio output element */}
        <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

        {/* Compact Live Status Strip (shown when active or connecting) */}
        {(isConnected || isConnecting) && (
          <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/90 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isConnecting
                      ? 'bg-amber-400'
                      : isCapSpeaking
                        ? 'bg-cyan-400'
                        : isUserSpeaking
                          ? 'bg-emerald-400'
                          : 'bg-emerald-500'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    isConnecting
                      ? 'bg-amber-400'
                      : isCapSpeaking
                        ? 'bg-cyan-400'
                        : isUserSpeaking
                          ? 'bg-emerald-400'
                          : 'bg-emerald-500'
                  }`}
                />
              </span>
              <span className="text-xs font-medium text-slate-200 truncate">
                {isConnecting
                  ? 'Connecting secure HD voice...'
                  : activeToolLabel
                    ? activeToolLabel
                    : isMuted
                      ? 'Microphone muted'
                      : isCapSpeaking
                        ? 'Cap is speaking — interrupt anytime'
                        : isUserSpeaking
                          ? 'Listening to you...'
                          : 'Live HD Voice • Listening'}
              </span>
            </div>

            {isConnected && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`p-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    isMuted
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                  aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={disconnect}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
                  aria-label="End voice call"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  End
                </button>
              </div>
            )}
          </div>
        )}

        {/* Transcript & Welcome Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {transcript.length === 0 && !isConnected && !isConnecting && (
            <div className="flex flex-col items-center text-center py-2 px-1 space-y-3.5">
              {/* Animated Voice Orb */}
              <div className="relative mt-1">
                <div className="absolute -inset-2.5 rounded-full bg-cyan-500/15 blur-lg animate-pulse" />
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600/30 via-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 flex items-center justify-center shadow-lg">
                  <CapVoiceWaveIcon className="w-7 h-7 text-cyan-300" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  OpenAI Realtime HD Voice
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Talk Live with Cap
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Natural, instant voice conversations for DSCR loans, property deal math, and confidential Notice of Default equity rescue.
                </p>
              </div>

              <div className="w-full max-w-xs grid grid-cols-1 gap-1.5 text-left">
                {[
                  'Instant DSCR, Cash Flow & ROI calculations',
                  'Live address lookup & rental comps',
                  'Keep low-rate 1st mortgages with 2nd-lien rescue',
                  'Interrupt anytime — zero hold music',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/75 border border-slate-800/80 text-xs text-slate-300"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transcript Messages */}
          {transcript.map((msg) => {
            if (msg.role === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                </div>
              );
            }

            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    isUser
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <CapVoiceWaveIcon className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="font-semibold text-[11px] text-cyan-300">Cap</span>
                    </div>
                  )}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                  <div
                    className={`text-[10px] mt-1 ${
                      isUser ? 'text-white/70' : 'text-slate-500'
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Active Tool Indicator */}
          {activeToolLabel && isConnected && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>{activeToolLabel}</span>
              </div>
            </div>
          )}

          {/* Live Voice Waveform Indicator */}
          {isCapSpeaking && isConnected && !activeToolLabel && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-end gap-0.5 h-3.5">
                  <span className="w-1 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-3.5 bg-cyan-300 rounded-full animate-bounce" style={{ animationDelay: '120ms' }} />
                  <span className="w-1 h-2.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '240ms' }} />
                  <span className="w-1 h-3 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '360ms' }} />
                </div>
                <span className="text-xs text-slate-400">Cap is speaking...</span>
              </div>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-4 mb-3 p-3 rounded-xl bg-red-950/70 border border-red-500/40 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-red-200 leading-relaxed">{error}</p>
          </div>
        )}

        {/* Controls Footer */}
        <div className="p-3.5 bg-[#0c1220] border-t border-slate-800/90 space-y-2.5">
          {isConnecting ? (
            <button
              type="button"
              disabled
              className="w-full py-3.5 rounded-xl bg-primary-600/80 text-white font-semibold text-sm flex items-center justify-center gap-2.5 cursor-not-allowed"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Connecting to Cap HD Voice...
            </button>
          ) : !isConnected ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={connect}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-cyan-600 hover:from-primary-500 hover:to-cyan-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-cyan-950/50"
              >
                <Mic className="w-4 h-4" />
                Start Voice Call with Cap
              </button>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] text-slate-500">
                  Private WebRTC audio • NMLS #252085
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setModalContext('general');
                    setShowLeadModal(true);
                  }}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Or submit form →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Quick-Type Input during active call (great for emails & exact street addresses) */}
              <form onSubmit={handleSendQuickText} className="flex items-center gap-2">
                <input
                  type="text"
                  value={quickText}
                  onChange={(e) => setQuickText(e.target.value)}
                  placeholder="Optional: type an email or property address..."
                  className="flex-1 bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={!quickText.trim()}
                  className="p-2 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
                  aria-label="Send text to Cap during call"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 truncate">
                  {leadCaptured
                    ? 'File sent to underwriting ✓'
                    : activeModel
                      ? `Speak naturally • ${activeModel}`
                      : 'Speak naturally — interrupt anytime'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setModalContext('general');
                    setShowLeadModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-primary-600/20 hover:bg-primary-600/30 text-cyan-300 border border-cyan-500/35 transition-colors shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Enter Info via Form
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lead Capture Modal */}
      <LeadCaptureModal
        isOpen={showLeadModal}
        onClose={() => setShowLeadModal(false)}
        onSuccess={handleLeadModalSuccess}
        context={modalContext}
        transcriptText={transcript
          .filter((m) => m.role !== 'system')
          .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
          .join('\n')}
      />
    </>
  );
}
