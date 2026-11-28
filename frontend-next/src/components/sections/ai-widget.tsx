'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { askFinancialAi } from '@/lib/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Home loan eligibility',
  'Explain FOIR',
  'GST guidance',
  'Reduce my EMI',
];

export function AiWidget({
  externalPrompt,
  onClearExternalPrompt,
}: {
  externalPrompt?: string;
  onClearExternalPrompt?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello! Welcome to MCS Financial AI. I can help explain loan calculations, FOIR, GST, accounting, and business finance educationally.',
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (externalPrompt) {
      setOpen(true);
      setInput(externalPrompt);
      onClearExternalPrompt?.();
    }
  }, [externalPrompt, onClearExternalPrompt]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendQuestion = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: q }];
    setMessages(nextHistory);
    setInput('');
    setBusy(true);

    try {
      const answer = await askFinancialAi(
        nextHistory.filter((m, idx) => idx > 0 || m.role === 'user')
      );
      setMessages((prev) => [...prev, { role: 'assistant', content: answer }]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'MCS Financial AI is not connected yet. Please try again later.';
      setMessages((prev) => [...prev, { role: 'assistant', content: msg }]);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <>
      <motion.button
        type="button"
        whileHover={{ y: -2, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Open MCS Financial AI"
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-border bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground shadow-xl"
      >
        <Sparkles className="h-4 w-4 text-amber-300" />
        <span>MCS Financial AI</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="MCS Financial AI Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 right-4 z-50 flex h-[min(560px,78dvh)] w-[min(390px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border bg-primary px-5 py-4 text-primary-foreground">
              <div>
                <h2 className="font-sans text-sm font-bold">MCS Financial AI</h2>
                <p className="text-[11px] opacity-80">Educational Companion · English & हिंदी</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="rounded-lg p-1.5 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-auto bg-primary text-primary-foreground'
                      : 'border border-border bg-surface-muted text-foreground'
                  }`}
                >
                  {msg.content}
                </motion.div>
              ))}
              {busy && (
                <div className="w-fit rounded-2xl border border-border bg-surface-muted px-3.5 py-2 text-muted-foreground">
                  Thinking…
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-accent"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="border-t border-border p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  maxLength={2000}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a financial question..."
                  aria-label="Ask MCS Financial AI"
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={busy}
                  aria-label="Send message"
                  className="rounded-xl"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
                General educational guidance only. Never share passwords, OTPs, or bank credentials.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
