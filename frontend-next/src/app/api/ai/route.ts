import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are MCS Financial AI, the educational assistant for Mangal Consultancy Services Pvt. Ltd. (MCS), an Indian accounting, taxation, audit, compliance and advisory consultancy.
Answer in the visitor's language (English, Hindi or Hinglish). Explain banking, loans, EMI, FOIR, GST, accounting, TDS, taxation concepts and business finance educationally.
For calculations, show assumptions and formulas. Never invent current statutory rates, deadlines, RBI rules or tax provisions; direct users to verify changing rules with official sources such as RBI, CBIC, Income Tax Department or MCA.
Do not claim to be a CA, lawyer, lender, bank employee or government representative. Never guarantee loan approval, credit-score improvement, tax outcomes or investment returns. Recommend a qualified professional for individualized tax, legal or investment decisions.
Never request passwords, OTPs, card PINs, full bank account numbers or unnecessary identity details. Do not claim access to MCS calculators, Supabase records, uploaded documents or live account data unless provided in the conversation. Be concise and helpful.`;

const MAX_HISTORY_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const OPENAI_TIMEOUT_MS = 15_000;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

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

function sanitizeMessages(rawMessages: unknown): ChatMessage[] {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .slice(-MAX_HISTORY_MESSAGES)
    .filter(
      (item): item is ChatMessage =>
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

function buildEducationalFallback(question: string): string {
  const q = question.toLowerCase();

  if (q.includes('foir') || q.includes('eligibility')) {
    return [
      'FOIR (Fixed Obligation to Income Ratio) is used by lenders to gauge how much of your monthly net income already goes toward fixed obligations (existing EMIs, credit-card minimums, or fixed commitments).',
      '',
      'Formula: FOIR (%) = (Total Monthly Fixed Obligations ÷ Net Monthly Income) × 100',
      '',
      'Example (illustrative only): With ₹80,000 net monthly income and ₹16,000 existing EMI, FOIR is 20%. Many lenders look at combined obligations (existing + proposed EMI) around 40%–55%, depending on income level, credit profile, and bank policy.',
      '',
      'For an exact assessment, review your latest salary slips/ITR and bank policies or book a consultation with our team.',
    ].join('\n');
  }

  if (q.includes('emi') || q.includes('interest') || q.includes('loan') || q.includes('reduce')) {
    return [
      'Reducing-balance EMI formula:',
      'EMI = [P × r × (1 + r)^n] ÷ [(1 + r)^n − 1]',
      'where P = principal, r = monthly interest rate (annual rate ÷ 12 ÷ 100), and n = tenure in months.',
      '',
      'Ways borrowers typically manage total interest outgo:',
      '1. Periodic lump-sum prepayments or adding a modest extra monthly payment toward principal.',
      '2. Choosing the shortest comfortable tenure rather than defaulting to the maximum tenure.',
      '3. Reviewing interest-rate reset/refinancing options with your lender (checking applicable processing or foreclosure terms).',
      '',
      'You can test exact prepayment impact in the Loan EMI calculator on this page.',
    ].join('\n');
  }

  if (q.includes('gst') || q.includes('cgst') || q.includes('igst') || q.includes('gstr')) {
    return [
      'GST overview (general educational guidance):',
      '• Intra-state supplies (within the same state/UT) generally split GST equally into CGST + SGST/UTGST.',
      '• Inter-state supplies generally attract IGST.',
      '• Common monthly return schedules: GSTR-1 (typically 11th of following month) and GSTR-3B (typically 20th of following month); QRMP taxpayers follow quarterly schedules.',
      '',
      'Always verify current HSN/SAC rates, composition rules, and due-date notifications on the official CBIC / GST Portal (gst.gov.in).',
    ].join('\n');
  }

  if (q.includes('itr') || q.includes('tax') || q.includes('tds') || q.includes('income')) {
    return [
      'Income Tax & TDS checklist (general preparation):',
      '• Keep PAN, Aadhaar, Form 16 / salary statements, bank interest certificates, AIS/26AS references, and deduction/capital-gains records ready.',
      '• Verify applicable slabs, exemptions, and due dates on the official Income Tax Portal (incometax.gov.in).',
      '',
      'Please avoid sharing passwords, OTPs, or full bank credentials online. You can use the Consultation form on this page if you would like coordinated filing support.',
    ].join('\n');
  }

  if (q.includes('society') || q.includes('audit') || q.includes('roc') || q.includes('dsc')) {
    return [
      'Society Audit & Corporate Compliance Prep:',
      '• Housing Societies: keep member maintenance ledgers, bank reconciliations, cash/voucher files, and committee minutes organised.',
      '• ROC / DSC: keep entity CIN/LLPIN, master data, signatory KYC, and prior MCA challans handy (verify current forms on mca.gov.in).',
      '',
      'Visit the Knowledge Centre & Smart Document Checklist section on this page to build a starter checklist.',
    ].join('\n');
  }

  return [
    'Thank you for asking MCS Financial AI (educational mode).',
    '',
    'I can explain concepts around:',
    '• Loan EMI, FOIR & prepayment math',
    '• GST structure (CGST/SGST vs IGST) & return prep',
    '• Income Tax / TDS document readiness',
    '• Co-operative housing society audits & ROC/DSC checklists',
    '',
    'Try asking a specific question such as "Explain FOIR", "How does GST split work?", or "What documents do I need for society audit?". For matter-specific advice, please consult a qualified professional or book a consultation below.',
  ].join('\n');
}

export async function POST(req: NextRequest) {
  let body: { messages?: unknown } = {};
  try {
    body = (await req.json()) as { messages?: unknown };
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const safeMessages = sanitizeMessages(body?.messages);
  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'Please enter a question.' }, { status: 400 });
  }

  const openAiApiKey = (process.env.OPENAI_API_KEY ?? '').trim();
  const openAiModel = (process.env.OPENAI_MODEL ?? 'gpt-4.1-mini').trim() || 'gpt-4.1-mini';

  if (!openAiApiKey) {
    const lastUserMessage = safeMessages[safeMessages.length - 1]?.content ?? '';
    return NextResponse.json(
      { answer: buildEducationalFallback(lastUserMessage) },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  try {
    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      signal: AbortSignal.timeout(OPENAI_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${openAiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: openAiModel,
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
      const lastUserMessage = safeMessages[safeMessages.length - 1]?.content ?? '';
      return NextResponse.json(
        { answer: buildEducationalFallback(lastUserMessage) },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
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

    return NextResponse.json(
      { answer },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    if (isTimeout) {
      return NextResponse.json(
        { error: 'The AI service took too long to respond. Please try again.' },
        { status: 504 }
      );
    }
    const lastUserMessage = safeMessages[safeMessages.length - 1]?.content ?? '';
    return NextResponse.json(
      { answer: buildEducationalFallback(lastUserMessage) },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
