import React, { useState } from 'react';
import { Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { getAuthenticatedHeaders } from '../lib/api/authHeaders';

const QUICK_PROMPTS = [
  'High-fiber South Asian breakfast ideas without peanuts',
  'Simple lentil swaps for busy weeknight dinners',
  'How can I prep quinoa and greens for 3 days?',
];

export function AiAssistantPage() {
  const { state, allUserAllergens, addAiMessage, clearAiMessages } = useAppState();
  const { language } = useI18n();
  const [input, setInput] = useState('');
  const [deepThinking, setDeepThinking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setError('');
    setInput('');
    addAiMessage({ conversation_id: 'conv-1', role: 'user', content: clean });
    setLoading(true);
    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: await getAuthenticatedHeaders(),
        body: JSON.stringify({
          message: clean,
          history: state.aiMessages.map((m) => ({ role: m.role, content: m.content })),
          allergens: allUserAllergens,
          deepThinking,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'Assistant is currently unavailable.');
        return;
      }
      addAiMessage({
        conversation_id: 'conv-1',
        role: 'assistant',
        content: data.reply,
        safety_banner: data.safetyBanner,
        model_used: data.modelUsed,
        thinking_used: data.thinkingUsed,
      });
    } catch {
      setError('Network error sending message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="AI Nutrition Assistant"
      subtitle="Educational Q&A respecting your allergen profile · Never diagnoses or prescribes"
      actions={
        <Button variant="outline" size="sm" onClick={clearAiMessages}>
          <Trash2 className="h-3.5 w-3.5" /> Reset Chat
        </Button>
      }
    >
      <div className="mx-auto max-w-4xl space-y-4">
        <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[#58665E]">Allergen exclusions active:</span>
            {allUserAllergens.length > 0 ? allUserAllergens.map((a) => (
              <Badge key={a} tone="error">{a}</Badge>
            )) : <Badge tone="neutral">None</Badge>}
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#192820] cursor-pointer">
            <input
              type="checkbox"
              checked={deepThinking}
              onChange={(e) => setDeepThinking(e.target.checked)}
              className="h-4 w-4 accent-[#176B4D]"
            />
            <Sparkles className="h-3.5 w-3.5 text-[#176B4D]" />
            Deep thinking mode
          </label>
        </Card>

        {error && <Alert tone="error">{error}</Alert>}

        <Card className="p-4 sm:p-6 space-y-4 min-h-[380px] max-h-[56vh] overflow-y-auto">
          {state.aiMessages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.safety_banner && (
                <Alert tone="warning" className="mb-2 max-w-2xl" title="Safety Scope Notice">
                  {msg.safety_banner}
                </Alert>
              )}
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#176B4D] text-white'
                    : 'bg-[#EEF3EF] text-[#192820]'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'assistant' && msg.model_used && (
                <span className="mt-1 text-[10px] text-[#58665E]">
                  {msg.model_used}{msg.thinking_used ? ' · high reasoning' : ''} · estimate guidance
                </span>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#58665E]">
              <Loader2 className="h-4 w-4 animate-spin text-[#176B4D]" />
              {deepThinking ? 'Reasoning carefully...' : 'Thinking...'}
            </div>
          )}
        </Card>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="rounded-full border border-[#E1E9E3] bg-white px-3 py-1.5 text-xs text-[#58665E] hover:bg-[#EEF3EF] hover:text-[#192820] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about meal swaps, fiber, cooking prep, or nutrition labels..."
            aria-label="Message nutrition assistant"
            className="flex-1 rounded-xl border border-[#E1E9E3] bg-white px-4 py-3 text-sm focus:border-[#176B4D] focus:outline-none"
          />
          <Button type="submit" disabled={loading || !input.trim()} size="lg">
            <Send className="h-4 w-4" /> Send
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
