// Coach LLM provider abstraction.
// ------------------------------------------------------------------
// Two backends are supported behind one streaming interface:
//
//   • "anthropic" — Claude via the official @anthropic-ai/sdk (production path,
//                   model claude-sonnet-4-6 as specified in the project brief).
//   • "deepinfra" — DeepInfra's hosted OpenAI-compatible API (default model
//                   DeepSeek V4.1 Flash: fast and cheap enough for per-move feedback).
//   • "local"     — any OpenAI-compatible server (e.g. LM Studio) for offline
//                   testing without an Anthropic key. Uses plain fetch + SSE so
//                   no extra dependency is needed.
//
// Selection (first match wins):
//   COACH_PROVIDER env var → else DEEPINFRA_API_KEY present → "deepinfra"
//   → else ANTHROPIC_API_KEY present → "anthropic"
//   → else OPENAI_BASE_URL present → "local" → else "none" (offline message).
//
// Every provider exposes:
//   { name, model, enabled, stream({system, userMessage, onText, signal, maxTokens}) }

import Anthropic from '@anthropic-ai/sdk';

// Control markers in the coach text stream so the UI can distinguish a reasoning
// model's live "thinking" from its final answer. These are ASCII control chars
// (SOH / STX) that never appear in normal model output; the client strips them.
export const THINK_MARK = String.fromCharCode(1); // thinking begins → show dimmed
export const ANSWER_MARK = String.fromCharCode(2); // answer begins → clear thinking, show clean

function pickProviderName() {
  if (process.env.COACH_PROVIDER) return process.env.COACH_PROVIDER.toLowerCase();
  if (process.env.DEEPINFRA_API_KEY?.trim()) return 'deepinfra';
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.OPENAI_BASE_URL) return 'local';
  return 'none';
}

// ---- Anthropic (Claude) --------------------------------------------------

function makeAnthropicProvider() {
  const model = process.env.COACH_MODEL || 'claude-sonnet-4-6';
  const enabled = !!process.env.ANTHROPIC_API_KEY;
  const client = enabled ? new Anthropic() : null;

  return {
    name: 'anthropic',
    model,
    enabled,
    async stream({ system, userMessage, onText, signal, maxTokens = 1024 }) {
      // Claude streams the answer directly (no separate "thinking" channel here),
      // so mark the answer up-front — the UI then renders it as a clean reply.
      onText(ANSWER_MARK);
      const s = client.messages.stream({
        model,
        max_tokens: maxTokens,
        system,
        // Snappy coaching — the heavy chess reasoning is already done by
        // Stockfish + the feature extractor, so the model just needs to explain.
        thinking: { type: 'disabled' },
        output_config: { effort: 'low' },
        messages: [{ role: 'user', content: userMessage }],
      });
      s.on('text', (delta) => onText(delta));
      if (signal) signal.addEventListener('abort', () => s.abort(), { once: true });
      await s.finalMessage();
    },
  };
}

// ---- Local / OpenAI-compatible (LM Studio, etc.) -------------------------

function normaliseBaseUrl(url) {
  const trimmed = (url || 'http://127.0.0.1:5004/v1').replace(/\/+$/, '');
  // Accept both ".../v1" and a bare host; the chat endpoint lives under /v1.
  return /\/v\d+$/.test(trimmed) ? trimmed : `${trimmed}/v1`;
}

function makeLocalProvider() {
  return makeOpenAICompatibleProvider({
    label: 'local',
    baseUrl: normaliseBaseUrl(process.env.OPENAI_BASE_URL),
    model: process.env.LOCAL_MODEL || 'gemma4-12b-qat-uncensored-hauhaucs-balanced',
    apiKey: process.env.OPENAI_API_KEY || 'lm-studio', // LM Studio ignores the value
    // Reasoning models spend a lot of tokens "thinking" before the visible answer.
    // Give enough budget for a real answer but keep it bounded. Tunable via env.
    defaultMaxTokens: Number(process.env.LOCAL_MAX_TOKENS) || 1500,
  });
}

// ---- DeepInfra (hosted, OpenAI-compatible) -------------------------------

function makeDeepInfraProvider() {
  return makeOpenAICompatibleProvider({
    label: 'deepinfra',
    baseUrl: (process.env.DEEPINFRA_BASE_URL || 'https://api.deepinfra.com/v1/openai').replace(/\/+$/, ''),
    model: process.env.DEEPINFRA_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash',
    apiKey: (process.env.DEEPINFRA_API_KEY || '').trim(),
    defaultMaxTokens: Number(process.env.DEEPINFRA_MAX_TOKENS) || 600,
    temperature: 0.2, // precise, data-bound teaching rather than creative flourish
  });
}

// ---- Shared OpenAI-compatible streaming client ---------------------------

function makeOpenAICompatibleProvider({ label, baseUrl, model, apiKey, defaultMaxTokens, temperature = 0.7 }) {
  return {
    name: `${label} (${model})`,
    model,
    enabled: !!apiKey,
    async stream({ system, userMessage, onText, signal, maxTokens, onUsage }) {
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal,
        body: JSON.stringify({
          model,
          stream: true,
          stream_options: { include_usage: true }, // final chunk reports token usage
          temperature,
          max_tokens: Math.max(maxTokens || 0, defaultMaxTokens),
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userMessage },
          ],
        }),
      });

      if (!resp.ok || !resp.body) {
        const detail = await resp.text().catch(() => '');
        throw new Error(`${label} LLM ${resp.status}: ${detail.slice(0, 200)}`);
      }

      // Parse the OpenAI-style SSE stream: lines of `data: {json}` / `data: [DONE]`.
      // Reasoning models split output into `reasoning_content` (internal thinking)
      // and `content` (the visible answer). Rather than hide the (often long)
      // thinking behind a spinner, we stream it live behind a THINK marker so the
      // UI shows it dimmed, then emit an ANSWER marker when the real answer starts
      // so the UI clears the thinking and shows a clean reply. If the model only
      // ever reasons, the thinking simply remains as the response.
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let sawContent = false;
      let sawReasoning = false;
      let done = false;
      let usage = null;

      while (!done) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? ''; // keep the (possibly partial) last line
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const data = trimmed.slice(5).trim();
          if (data === '[DONE]') {
            done = true;
            break;
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.usage) usage = parsed.usage;
            const delta = parsed.choices?.[0]?.delta || {};
            if (typeof delta.reasoning_content === 'string' && delta.reasoning_content.length) {
              if (!sawReasoning) {
                sawReasoning = true;
                onText(THINK_MARK);
              }
              onText(delta.reasoning_content);
            }
            if (typeof delta.content === 'string' && delta.content.length) {
              if (!sawContent) {
                sawContent = true;
                onText(ANSWER_MARK);
              }
              onText(delta.content);
            }
          } catch {
            /* ignore keep-alive / partial lines */
          }
        }
      }

      if (usage) onUsage?.(usage);

      // Model produced no visible answer at all → make sure the UI shows
      // something by promoting the thinking (if any) to the answer.
      if (!sawContent && !sawReasoning) {
        onText(ANSWER_MARK);
      }
    },
  };
}

// ---- Factory -------------------------------------------------------------

export function getCoachProvider() {
  const name = pickProviderName();
  if (name === 'deepinfra') return makeDeepInfraProvider();
  if (name === 'anthropic') return makeAnthropicProvider();
  if (name === 'local' || name === 'openai') return makeLocalProvider();
  return { name: 'none', model: null, enabled: false, stream: null };
}
