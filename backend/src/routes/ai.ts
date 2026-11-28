import { Router, type Request, type Response } from 'express';
import type { AppConfig } from '../config/env.js';
import { logError } from '../middleware/logger.js';
import type { ChatMessage } from '../types/api.js';

const SYSTEM_PROMPT = `You are MCS Financial AI, the educational assistant for Mangal Consultancy Services Pvt. Ltd. (MCS), an Indian accounting, taxation, audit, compliance and advisory consultancy.
Answer in the visitor's language (English, Hindi or Hinglish). Explain banking, loans, EMI, FOIR, GST, accounting, TDS, taxation concepts and business finance educationally.
For calculations, show assumptions and formulas. Never invent current statutory rates, deadlines, RBI rules or tax provisions; direct users to verify changing rules with official sources such as RBI, CBIC, Income Tax Department or MCA.
Do not claim to be a CA, lawyer, lender, bank employee or government representative. Never guarantee loan approval, credit-score improvement, tax outcomes or investment returns. Recommend a qualified professional for individualized tax, legal or investment decisions.
Never request passwords, OTPs, card PINs, full bank account numbers or unnecessary identity details. Do not claim access to MCS calculators, Supabase records, uploaded documents or live account data unless provided in the conversation. Be concise and helpful.`;

const MAX_HISTORY_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const OPENAI_TIMEOUT_MS = 15_000;

interface OpenAIOutputPart {
  type?: string;
  text?: string;
}

interface OpenAIOutputItem {
  content?: OpenAIOutputPart[];
}

interface OpenAIResponsesPayload {
  output?: OpenAIOutputItem[];
}

export interface AiRouterDeps {
  config: AppConfig;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

function sanitizeMessages(rawMessages: unknown): ChatMessage[] {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .slice(-MAX_HISTORY_MESSAGES)
    .filter(
      (item): item is { role: 'user' | 'assistant'; content: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        'role' in item &&
        (item.role === 'user' || item.role === 'assistant') &&
        'content' in item &&
        typeof item.content === 'string'
    )
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, MAX_MESSAGE_LENGTH),
    }));
}

export function createAiRouter({
  config,
  fetchImpl = fetch,
  timeoutMs = OPENAI_TIMEOUT_MS,
}: AiRouterDeps): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    if (!config.openAiApiKey) {
      res.status(503).json({
        error: 'MCS Financial AI is not configured yet. Please contact the website administrator.',
      });
      return;
    }

    const safeMessages = sanitizeMessages(req.body?.messages);
    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    try {
      const upstream = await fetchImpl('https://api.openai.com/v1/responses', {
        method: 'POST',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          Authorization: `Bearer ${config.openAiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.openAiModel,
          instructions: SYSTEM_PROMPT,
          input: safeMessages.map((msg) => ({
            role: msg.role,
            content: [{ type: 'input_text', text: msg.content }],
          })),
          max_output_tokens: 700,
        }),
      });

      const result = (await upstream.json().catch(() => ({}))) as OpenAIResponsesPayload;
      if (!upstream.ok) {
        logError('openai_upstream_error', `HTTP ${upstream.status}`, { status: upstream.status });
        res.status(502).json({
          error: 'The AI service could not complete this request. Please try again shortly.',
        });
        return;
      }

      const answer = (result.output ?? [])
        .flatMap((item) => item.content ?? [])
        .filter((part) => part.type === 'output_text' && typeof part.text === 'string')
        .map((part) => part.text ?? '')
        .join('\n')
        .trim();

      if (!answer) {
        throw new Error('Empty AI response');
      }

      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ answer });
    } catch (err) {
      const isTimeout =
        err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      logError('ai_request_failed', err, { timeout: isTimeout });

      if (isTimeout) {
        res.status(504).json({
          error: 'The AI service took too long to respond. Please try again.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to process this question right now. Please try again.',
      });
    }
  });

  return router;
}
