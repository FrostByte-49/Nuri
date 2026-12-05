import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send, X, Lock, Plus, Trash2, Zap, Loader2,
  ChevronDown, History, ArrowRight, User
} from 'lucide-react';
import { apiPost } from '../lib/api';
import { useApp } from '../context/AppContext';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

const SUGGESTIONS = [
  { en: 'Build me an AM routine for oily skin', ko: '지성 피부를 위한 아침 루틴을 짜줘' },
  { en: 'What order should I layer my serums?', ko: '세럼 레이어링 순서가 궁금해' },
  { en: 'Best SPF for sensitive skin?', ko: '민감성 피부에 좋은 선크림 추천' },
  { en: 'How do I use retinol safely?', ko: '레티놀 안전한 사용법 알려줘' },
];

export const RoutineChatWidget: React.FC = () => {
  const { t, isAuthenticated, user } = useApp();
  const storageKey = `nuri_chats_${user?.id || 'guest'}`;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved: ChatSession[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (saved.length > 0) {
      setSessions(saved);
      setActiveId(saved[0].id);
    } else {
      const initial: ChatSession = {
        id: Date.now().toString(),
        title: t('New Chat', '새 대화'),
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      setSessions([initial]);
      setActiveId(initial.id);
    }
  }, [storageKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, sending, open]);

  const persist = (next: ChatSession[]) => {
    setSessions(next);
    localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 15)));
  };

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];

  const createNewChat = () => {
    const fresh: ChatSession = {
      id: Date.now().toString(),
      title: t('New Chat', '새 대화'),
      messages: [],
      updatedAt: new Date().toISOString(),
    };
    persist([fresh, ...sessions]);
    setActiveId(fresh.id);
    setShowHistory(false);
  };

  const deleteChat = (id: string) => {
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const fresh: ChatSession = {
        id: Date.now().toString(),
        title: t('New Chat', '새 대화'),
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      persist([fresh]);
      setActiveId(fresh.id);
    } else {
      persist(remaining);
      if (activeId === id) setActiveId(remaining[0].id);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || sending || !activeSession) return;
    const clean = text.trim();
    const userMsg: ChatMessage = { role: 'user', text: clean };
    const nextMsgs = [...activeSession.messages, userMsg];
    const updatedTitle =
      activeSession.messages.length === 0 ? clean.slice(0, 26) : activeSession.title;

    const withUser = sessions.map((s) =>
      s.id === activeSession.id
        ? { ...s, title: updatedTitle, messages: nextMsgs, updatedAt: new Date().toISOString() }
        : s
    );
    persist(withUser);
    setInput('');
    setSending(true);

    try {
      const res = await apiPost<{ reply: string }>('/api/kbeauty/chat', {
        message: clean,
        history: nextMsgs,
      });
      const finalMsgs = [...nextMsgs, { role: 'assistant' as const, text: res.reply }];
      const withReply = withUser.map((s) =>
        s.id === activeSession.id
          ? { ...s, messages: finalMsgs, updatedAt: new Date().toISOString() }
          : s
      );
      persist(withReply);
    } catch {
      const errMsgs = [
        ...nextMsgs,
        {
          role: 'assistant' as const,
          text: t(
            'Something went wrong. Please try again.',
            '오류가 발생했습니다. 다시 시도해 주세요.'
          ),
        },
      ];
      const withErr = withUser.map((s) =>
        s.id === activeSession.id ? { ...s, messages: errMsgs } : s
      );
      persist(withErr);
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-24 right-4 sm:bottom-8 sm:right-6 z-40 flex flex-col items-end gap-3">

      {/* ===== Chat Panel ===== */}
      {open && (
        <div className="w-[calc(100vw-2rem)] sm:w-[420px] h-[600px] max-h-[calc(100vh-8rem)] bg-gradient-to-b from-[#faf9f6] to-[#f0ede6] border border-[#151412]/10 rounded-3xl shadow-[0_24px_60px_-20px_rgba(21,20,18,0.35)] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">

          {/* ===== Header ===== */}
          <div className="relative px-4 py-3.5 bg-white/70 backdrop-blur-md border-b border-[#151412]/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" fill="currentColor" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#4b6b5b] border-2 border-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-tight truncate">
                  {t('Routine Assistant', '루틴 어시스턴트')}
                </p>
                <p className="text-[10px] text-[#6f6a62] font-mono-label uppercase tracking-wider">
                  {sending ? t('Typing…', '입력 중…') : t('Online · AI', '온라인 · AI')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className={`p-1.5 rounded-full transition ${
                    showHistory ? 'bg-[#151412] text-[#f6f4ef]' : 'hover:bg-[#151412]/5 text-[#6f6a62]'
                  }`}
                  title={t('Chat History', '대화 기록')}
                >
                  <History className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-full hover:bg-[#151412]/5 text-[#6f6a62] hover:text-[#151412] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {isAuthenticated ? (
            <>
              {/* ===== History Drawer ===== */}
              {showHistory && (
                <div className="px-3 py-2.5 border-b border-[#151412]/10 bg-[#ebe7e0]/60 max-h-40 overflow-y-auto no-scrollbar space-y-1">
                  <div className="flex items-center justify-between pb-1.5">
                    <span className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62]">
                      {t('Recent Chats', '최근 대화')}
                    </span>
                    <button
                      type="button"
                      onClick={createNewChat}
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-[#8f5f4a] hover:underline"
                    >
                      <Plus className="w-2.5 h-2.5" /> {t('New', '새 대화')}
                    </button>
                  </div>
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className={`group flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg cursor-pointer transition ${
                        s.id === activeSession?.id
                          ? 'bg-[#151412] text-[#f6f4ef]'
                          : 'bg-white text-[#4b473f] hover:bg-[#151412]/5'
                      }`}
                      onClick={() => {
                        setActiveId(s.id);
                        setShowHistory(false);
                      }}
                    >
                      <span className="truncate flex-1 text-left">{s.title}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteChat(s.id);
                        }}
                        aria-label="Delete chat"
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* ===== Messages ===== */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {(!activeSession || activeSession.messages.length === 0) && (
                  <div className="space-y-4 py-2">
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" fill="currentColor" />
                      </div>
                      <p className="text-[13px] font-semibold">
                        {t('How can I help?', '무엇을 도와드릴까요?')}
                      </p>
                      <p className="text-[11px] text-[#6f6a62] leading-relaxed max-w-[260px] mx-auto">
                        {t(
                          'Ask about layering, AM/PM routines, or ingredient pairing.',
                          '레이어링, 아침/저녁 루틴, 성분 궁합에 대해 물어보세요.'
                        )}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#6f6a62] px-1">
                        {t('Try asking', '이렇게 물어보세요')}
                      </p>
                      {SUGGESTIONS.map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => sendMessage(t(s.en, s.ko))}
                          className="group w-full text-left flex items-center justify-between gap-2 text-[11px] px-3 py-2 rounded-xl bg-white border border-[#151412]/10 hover:border-[#8f5f4a]/50 hover:bg-white/90 transition"
                        >
                          <span className="text-[#4b473f] group-hover:text-[#151412]">
                            {t(s.en, s.ko)}
                          </span>
                          <ArrowRight className="w-3 h-3 text-[#6f6a62] group-hover:text-[#8f5f4a] group-hover:translate-x-0.5 transition-all shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeSession?.messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex items-end gap-2 ${
                      m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        m.role === 'user'
                          ? 'bg-[#151412] text-[#f6f4ef]'
                          : 'bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] text-white'
                      }`}
                    >
                      {m.role === 'user' ? (
                        <User className="w-3 h-3" />
                      ) : (
                        <Zap className="w-3 h-3" fill="currentColor" />
                      )}
                    </div>
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-[12px] leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#151412] text-[#f6f4ef] rounded-br-sm'
                          : 'bg-white border border-[#151412]/10 text-[#151412] rounded-bl-sm shadow-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex items-end gap-2">
                    <div className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center">
                      <Zap className="w-3 h-3 text-white" fill="currentColor" />
                    </div>
                    <div className="bg-white border border-[#151412]/10 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8f5f4a] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8f5f4a] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8f5f4a] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* ===== Input ===== */}
              <form
                onSubmit={onSubmit}
                className="p-3 border-t border-[#151412]/10 bg-white/70 backdrop-blur-sm flex gap-2 items-center"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('Ask about your routine…', '루틴에 대해 물어보세요…')}
                  className="flex-1 text-[12px] bg-[#f0ede6] border border-transparent rounded-full px-4 py-2.5 focus:outline-none focus:bg-white focus:border-[#151412]/20 transition-colors placeholder:text-[#6f6a62]"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="p-2.5 rounded-full bg-gradient-to-br from-[#151412] to-[#2c2a26] hover:from-[#8f5f4a] hover:to-[#6d4535] text-[#f6f4ef] disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center py-10">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center shadow-lg">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1.5">
                <p className="font-display text-lg font-normal">
                  {t('Unlock the AI Assistant', 'AI 어시스턴트 잠금 해제')}
                </p>
                <p className="text-[11px] text-[#6f6a62] leading-relaxed max-w-[260px]">
                  {t(
                    'Sign in to save chat history and get personalized K-beauty routine advice.',
                    '로그인하여 대화 기록을 저장하고 맞춤 K-뷰티 루틴을 추천받으세요.'
                  )}
                </p>
              </div>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#151412] hover:bg-[#2c2a26] text-[#f6f4ef] text-xs font-semibold transition"
              >
                {t('Sign In', '로그인')}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ===== Floating Trigger ===== */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        className="group relative flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full bg-[#151412] text-[#f6f4ef] shadow-[0_12px_32px_-8px_rgba(21,20,18,0.4)] hover:bg-[#2c2a26] hover:scale-[1.02] active:scale-[0.98] transition-all"
      >
        <div className="relative w-7 h-7 rounded-full bg-gradient-to-br from-[#8f5f4a] to-[#6d4535] flex items-center justify-center shrink-0">
          <Zap className="w-3.5 h-3.5 text-white" fill="currentColor" />
        </div>
        <span className="text-xs font-semibold whitespace-nowrap">
          {open ? t('Close', '닫기') : t('Ask NURI', 'NURI에게 묻기')}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
    </div>
  );
};