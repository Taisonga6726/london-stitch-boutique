import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, User, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from '@/contexts/LanguageContext';
import { getProducts, CURRENCY_SYMBOLS } from '@/lib/products';
import ReactMarkdown from 'react-markdown';

type Msg = { role: 'user' | 'assistant'; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-assistant`;

function buildCatalogText(): string {
  const products = getProducts();
  return products
    .map(
      (p) =>
        `• ${p.name.en} / ${p.name.ru} — ${CURRENCY_SYMBOLS[p.currency]}${p.price} ${p.currency} | Category: ${p.category}${p.subcategory ? '/' + p.subcategory : ''} | Materials: ${p.materials.en} | Dimensions: ${p.dimensions.en} | ${p.inStock === false ? 'OUT OF STOCK' : 'In stock'}`
    )
    .join('\n');
}

export default function ChatWidget() {
  const { t, lang } = useTranslation();
  const [open, setOpen] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (open && registered && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, registered]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !acceptPrivacy) return;

    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({ name: name.trim(), phone: phone.trim() })
        .select('id')
        .single();

      if (error) throw error;
      setSessionId(data.id);
      setRegistered(true);

      // Add greeting
      const greeting: Msg = {
        role: 'assistant',
        content: lang === 'ru'
          ? `Здравствуйте, ${name.trim()}! 👋 Я ваш помощник в Larisa Ward. Помогу выбрать сумку или аксессуар, рассчитаю стоимость и оформлю заказ. Что вас интересует?`
          : `Hello, ${name.trim()}! 👋 I'm your assistant at Larisa Ward. I can help you choose a bag or accessory, calculate costs, and place an order. What are you looking for?`,
      };
      setMessages([greeting]);

      // Save greeting to DB
      await supabase.from('chat_messages').insert({
        session_id: data.id,
        role: 'assistant',
        content: greeting.content,
      });
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading || !sessionId) return;

    const userMsg: Msg = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Save user message to DB
    await supabase.from('chat_messages').insert({
      session_id: sessionId,
      role: 'user',
      content: userMsg.content,
    });

    // Build messages for AI with catalog
    const catalogMsg = { role: 'system' as const, content: 'CATALOG:\n' + buildCatalogText() };
    const allMessages = [catalogMsg, ...messages.filter(m => m.role !== 'assistant' || messages.indexOf(m) > 0 ? true : false), userMsg];

    let assistantSoFar = '';
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && prev.length > 1 && prev[prev.length - 2]?.role === 'user') {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: 'assistant', content: assistantSoFar }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages, session_id: sessionId }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error('Stream failed');
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') { streamDone = true; break; }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }

      // Check for ticket request
      if (assistantSoFar.includes('[TICKET:')) {
        const match = assistantSoFar.match(/\[TICKET:(.*?)\]/);
        const reason = match?.[1] || '';
        await supabase.from('chat_tickets').insert({ session_id: sessionId, reason });
        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-session-update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
          body: JSON.stringify({ session_id: sessionId, has_ticket: true }),
        });
      }

      // Save assistant message
      if (assistantSoFar) {
        await supabase.from('chat_messages').insert({
          session_id: sessionId,
          role: 'assistant',
          content: assistantSoFar,
        });
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errorMsg = lang === 'ru' ? 'Ошибка соединения. Попробуйте ещё раз.' : 'Connection error. Please try again.';
      setMessages((prev) => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, sessionId, messages, lang]);

  const requestOperator = async () => {
    if (!sessionId) return;
    const reason = lang === 'ru' ? 'Клиент запросил оператора' : 'Customer requested operator';
    await supabase.from('chat_tickets').insert({ session_id: sessionId, reason });
    await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-session-update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
      body: JSON.stringify({ session_id: sessionId, has_ticket: true }),
    });

    const msg = lang === 'ru'
      ? '✅ Ваш запрос передан оператору. Мы свяжемся с вами в ближайшее время!'
      : '✅ Your request has been forwarded to an operator. We will contact you soon!';
    setMessages((prev) => [...prev, { role: 'assistant', content: msg }]);
    await supabase.from('chat_messages').insert({ session_id: sessionId, role: 'assistant', content: msg });
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Chat"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-3rem)] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-accent text-accent-foreground">
            <div className="flex items-center gap-2">
              <MessageCircle size={18} />
              <span className="font-display text-sm font-semibold">Larisa Ward</span>
            </div>
            <button onClick={() => setOpen(false)} className="hover:opacity-70">
              <X size={18} />
            </button>
          </div>

          {!registered ? (
            /* Registration form */
            <form onSubmit={handleRegister} className="flex-1 p-4 flex flex-col gap-3 justify-center">
              <p className="text-sm text-center text-muted-foreground mb-2">
                {lang === 'ru' ? 'Представьтесь, чтобы начать чат' : 'Enter your details to start chatting'}
              </p>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'ru' ? 'Ваше имя' : 'Your name'}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                required
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'ru' ? 'Телефон' : 'Phone'}
                type="tel"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                required
              />
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPrivacy}
                  onChange={(e) => setAcceptPrivacy(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-border accent-accent"
                />
                <span className="text-xs text-muted-foreground leading-tight">
                  {lang === 'ru' ? (
                    <>Я принимаю <a href="/privacy" target="_blank" className="underline text-accent">политику конфиденциальности</a></>
                  ) : (
                    <>I accept the <a href="/privacy" target="_blank" className="underline text-accent">privacy policy</a></>
                  )}
                </span>
              </label>
              <button
                type="submit"
                disabled={!name.trim() || !phone.trim() || !acceptPrivacy}
                className="w-full bg-accent text-accent-foreground py-2.5 rounded-lg text-sm font-medium tracking-wide uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {lang === 'ru' ? 'Начать чат' : 'Start Chat'}
              </button>
            </form>
          ) : (
            /* Chat interface */
            <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-accent text-accent-foreground rounded-br-sm'
                          : 'bg-muted text-foreground rounded-bl-sm'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none [&>p]:m-0 [&>ul]:m-0 [&>ol]:m-0">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                  <div className="flex justify-start">
                    <div className="bg-muted px-3 py-2 rounded-xl rounded-bl-sm">
                      <Loader2 size={16} className="animate-spin text-muted-foreground" />
                    </div>
                  </div>
                )}
              </div>

              {/* Operator button */}
              <div className="px-3 pb-1">
                <button
                  onClick={requestOperator}
                  className="text-[11px] text-muted-foreground hover:text-accent transition-colors flex items-center gap-1"
                >
                  <User size={12} />
                  {lang === 'ru' ? 'Позвать оператора' : 'Request operator'}
                </button>
              </div>

              {/* Input */}
              <div className="px-3 pb-3">
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder={lang === 'ru' ? 'Напишите сообщение...' : 'Type a message...'}
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                    disabled={isLoading}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={isLoading || !input.trim()}
                    className="bg-accent text-accent-foreground p-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
