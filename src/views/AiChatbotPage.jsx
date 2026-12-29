"use client";

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { confirmDelete, sweetToast } from '../utils/alerts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STORAGE_KEY = 'saved-chats-v2';
const SESSIONS_KEY = 'studymate-sessions-v1';

const QUICK_CHIPS = [
  { icon: 'fa-lightbulb', label: 'Explain recursion', msg: 'Explain the concept of recursion in programming' },
  { icon: 'fa-chart-simple', label: 'Calculate CGPA', msg: 'How do I calculate CGPA from my grades?' },
  { icon: 'fa-book', label: 'Exam prep tips', msg: 'Give me tips for exam preparation' },
  { icon: 'fa-cubes', label: 'What is OOP?', msg: 'What is object-oriented programming?' },
];

function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function serializeMessages(messages) {
  return messages.map((m) => ({
    id: m.id,
    role: m.role,
    text: m.text,
    timestamp: m.timestamp,
    error: Boolean(m.error),
    attachments: (m.attachments || []).map((a) => ({
      name: a.name,
      ext: a.ext,
      isImage: a.isImage,
      dataUrl: a.dataUrl && a.dataUrl.length < 300000 ? a.dataUrl : undefined,
    })),
  }));
}

function deriveTitle(messages) {
  const firstUser = messages.find((m) => m.role === 'user' && m.text);
  if (!firstUser) return 'New Conversation';
  const clean = firstUser.text.trim().replace(/\s+/g, ' ');
  return clean.length > 44 ? `${clean.slice(0, 44)}…` : clean;
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    // Migrate legacy single-chat history if present
    const legacyRaw = localStorage.getItem(STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (Array.isArray(legacy) && legacy.length > 0) {
        return [
          {
            id: `chat-${Date.now()}`,
            title: deriveTitle(legacy),
            updatedAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
            messages: legacy,
          },
        ];
      }
    }
    return [];
  } catch {
    return [];
  }
}

function persistSessions(sessions) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // ignore storage quota errors
  }
}

function readAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

function renderInlineFormatting(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-zinc-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-blue-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function BotMessageContent({ text }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
      {blocks.map((block, idx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^\w*\n/, '');
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-xl bg-obsidian-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{inner}</code>
            </pre>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-wrap">
            {renderInlineFormatting(block)}
          </p>
        );
      })}
    </div>
  );
}

export default function AiChatbotPage() {
  useDocumentTitle('StudyMate AI - ClassMate Pro');

  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState('chat-init');
  const [messages, setMessages] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [validationError, setValidationError] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isGeneratingRef = useRef(false);
  const messagesRef = useRef(messages);
  const activeSessionIdRef = useRef(activeSessionId);

  messagesRef.current = messages;
  activeSessionIdRef.current = activeSessionId;

  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
    if (loaded.length > 0 && loaded[0]) {
      setActiveSessionId(loaded[0].id || `chat-${Date.now()}`);
      setMessages(loaded[0].messages || []);
    } else {
      setActiveSessionId(`chat-${Date.now()}`);
    }
  }, []);

  const saveMessages = (nextMessages) => {
    const serializable = serializeMessages(nextMessages);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // ignore
    }
    if (serializable.length === 0) return;

    const sid = activeSessionIdRef.current;
    const entry = {
      id: sid,
      title: deriveTitle(serializable),
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages: serializable,
    };

    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sid);
      const updated = [entry, ...filtered].slice(0, 30);
      persistSessions(updated);
      return updated;
    });
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      selectedFiles.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateBotMessage = (id, patch, persist = false) => {
    setMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
      if (persist) saveMessages(next);
      return next;
    });
  };

  const stopResponse = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    isGeneratingRef.current = false;
    setIsGenerating(false);
    saveMessages(messagesRef.current);
  };

  const startTypingEffect = (botId, fullText) => {
    const chars = fullText.split('');
    let idx = 0;
    let buffer = '';

    const typeNext = () => {
      if (!isGeneratingRef.current) {
        updateBotMessage(botId, { text: buffer, loading: false }, true);
        return;
      }
      if (idx < chars.length) {
        const ch = chars[idx++];
        buffer += ch;
        const delay = /[.,!?]/.test(ch) ? 260 : Math.random() * 8 + 10;
        updateBotMessage(botId, { text: buffer, loading: false });
        typingTimerRef.current = setTimeout(typeNext, delay);
      } else {
        isGeneratingRef.current = false;
        setIsGenerating(false);
        updateBotMessage(botId, { text: buffer, loading: false }, true);
      }
    };
    typeNext();
  };

  const generateAPIResponse = async (botId, promptText) => {
    const maxRetries = 2;
    let retryCount = 0;

    const tryRequest = async () => {
      try {
        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: promptText,
          }),
        });

        const rawText = await response.text();
        let data;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch {
          throw new Error('Invalid response from AI service');
        }

        if (!response.ok) {
          const errorMsg =
            data?.error || `Error: ${response.status} ${response.statusText}`;
          const isOverloaded =
            /overload|rate limit|unavailable/i.test(errorMsg) ||
            [429, 503, 502, 500].includes(response.status);
          if (isOverloaded && retryCount < maxRetries) {
            retryCount++;
            const waitMs = Math.pow(2, retryCount) * 1000;
            updateBotMessage(botId, {
              text: `Model is busy - retrying in ${Math.round(waitMs / 1000)}s... (${retryCount}/${maxRetries})`,
              loading: false,
            });
            await new Promise((resolve) => setTimeout(resolve, waitMs));
            return tryRequest();
          }
          throw new Error(errorMsg);
        }

        const apiResponse = data?.reply;
        if (!apiResponse) throw new Error('Invalid response format from AI service');

        startTypingEffect(botId, apiResponse);
      } catch (error) {
        let errorMessage = error.message;
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
          errorMessage = 'Cannot connect to the API. Please check your internet connection.';
        } else if (error.message.includes('NetworkError')) {
          errorMessage = 'Network error occurred. Please check your connection and try again.';
        } else if (error.message.includes('CORS')) {
          errorMessage = 'Access to API is restricted. Please check API key and permissions.';
        }

        if (retryCount < maxRetries && /network|fetch|NetworkError|timeout/i.test(error.message)) {
          retryCount++;
          const waitMs = Math.min(1000 * Math.pow(2, retryCount), 8000);
          updateBotMessage(botId, {
            text: `Connection issue - retrying in ${Math.round(waitMs / 1000)}s... (${retryCount}/${maxRetries})`,
            loading: false,
          });
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          return tryRequest();
        }

        isGeneratingRef.current = false;
        setIsGenerating(false);
        updateBotMessage(
          botId,
          { text: `Sorry, I encountered an error: ${errorMessage}`, loading: false, error: true },
          true
        );
      }
    };

    await tryRequest();
  };

  const sendMessage = async (overrideText) => {
    if (isGeneratingRef.current) {
      stopResponse();
      return;
    }

    const rawText = (typeof overrideText === 'string' ? overrideText : input).trim();
    if (!rawText) {
      setValidationError(true);
      setTimeout(() => setValidationError(false), 1800);
      return;
    }

    const filesToSend = [...selectedFiles];
    const attachmentNames = filesToSend.map((f) => f.file.name).join(', ');
    const messageForApi = rawText + (attachmentNames ? `\nAttached files: ${attachmentNames}` : '');

    const attachments = await Promise.all(
      filesToSend.map(async (item) => {
        const isImage = item.file.type.startsWith('image/');
        const ext = (item.file.name.split('.').pop() || '').toUpperCase();
        const dataUrl = isImage ? await readAsDataUrl(item.file) : undefined;
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        return { name: item.file.name, ext, isImage, dataUrl };
      })
    );

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: messageForApi,
      attachments,
      timestamp: getTimestamp(),
    };

    const botId = `b-${Date.now() + 1}`;
    const botPlaceholder = {
      id: botId,
      role: 'bot',
      text: '',
      loading: true,
      timestamp: getTimestamp(),
    };

    isGeneratingRef.current = true;
    setIsGenerating(true);
    setSelectedFiles([]);
    setInput('');
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      if (!isGeneratingRef.current) return;
      setMessages((prev) => [...prev, botPlaceholder]);
      generateAPIResponse(botId, messageForApi);
    }, 350);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => {
      const next = [...prev];
      files.forEach((f) => {
        if (!next.some((sf) => sf.file.name === f.name && sf.file.size === f.size)) {
          next.push({
            file: f,
            previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
          });
        }
      });
      return next;
    });
    e.target.value = '';
  };

  const removeAttachment = (idx) => {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleNewChat = () => {
    stopResponse();
    setActiveSessionId(`chat-${Date.now()}`);
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
    setHistoryOpen(false);
  };

  const handleSelectSession = (session) => {
    stopResponse();
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    setHistoryOpen(false);
  };

  const handleDeleteSession = (sessionId, e) => {
    e.stopPropagation();
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      persistSessions(updated);
      return updated;
    });
    if (activeSessionId === sessionId) {
      setActiveSessionId(`chat-${Date.now()}`);
      setMessages([]);
      localStorage.removeItem(STORAGE_KEY);
    }
    sweetToast('Conversation removed.', 'success');
  };

  const handleClearChat = async () => {
    const confirmed = await confirmDelete({
      title: 'Delete all chat history?',
      text: 'All saved StudyMate AI conversations will be permanently cleared.',
      confirmButtonText: 'Yes, clear all',
    });
    if (confirmed) {
      stopResponse();
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SESSIONS_KEY);
      localStorage.removeItem('saved-chats');
      setSessions([]);
      setActiveSessionId(`chat-${Date.now()}`);
      setMessages([]);
      setHistoryOpen(false);
      sweetToast('All chat history deleted.', 'success');
    }
  };

  const handleCopy = (id, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      toast.success('Response copied!');
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    });
  };

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-white pt-[72px] text-zinc-900">
      {/* Subtle ambient background */}
      <div className="pointer-events-none absolute inset-x-0 top-16 h-80 bg-gradient-to-b from-blue-50/60 via-cyan-50/25 to-transparent" />
      {/* Slide-Over History Drawer */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-obsidian-950/40 backdrop-blur-xs"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col border-r border-slate-200 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <i className="fas fa-clock-rotate-left text-xs" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">Chat History</h2>
                  <p className="text-[11px] text-slate-500">
                    {sessions.length} saved conversation{sessions.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-zinc-900"
              >
                <i className="fas fa-times text-xs" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <i className="fas fa-comments text-2xl text-slate-300" />
                  <p className="mt-2.5 text-xs font-medium text-slate-500">
                    No saved conversations yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {sessions.map((s) => {
                    const isActive = s.id === activeSessionId && messages.length > 0;
                    return (
                      <div
                        key={s.id}
                        onClick={() => handleSelectSession(s)}
                        className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                          isActive
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">{s.title}</p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {s.messages?.length || 0} messages · {s.updatedAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(s.id, e)}
                          title="Delete conversation"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        >
                          <i className="fas fa-trash-alt text-[10px]" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {sessions.length > 0 && (
              <div className="border-t border-slate-100 p-3">
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
                >
                  <i className="fas fa-trash-alt text-[10px]" />
                  Clear All History
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Chat Column */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {/* Floating Action Strip */}
        <div className="px-4 pt-3 sm:px-6">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-2 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-700"
            >
              <i className="fas fa-clock-rotate-left text-[11px] text-blue-500" />
              <span>History</span>
              {sessions.length > 0 && (
                <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                  {sessions.length}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-slate-500">
                StudyMate AI <span className="text-slate-300">·</span> Gemini 3.8 Flash
              </span>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:from-blue-400 hover:to-cyan-400"
            >
              <i className="fas fa-plus text-[10px]" />
              <span>New Chat</span>
            </button>
          </div>
        </div>

        {/* Messages / Welcome Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {messages.length === 0 ? (
              <div className="flex min-h-[54vh] flex-col items-center justify-center text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500" />
                  StudyMate AI
                </span>
                <h1 className="mt-5 text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl">
                  Ask anything about{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                    your studies
                  </span>
                </h1>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-500">
                  Explain tricky topics, debug code, plan semester goals, or prepare for exams in
                  seconds.
                </p>

                <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => sendMessage(chip.msg)}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 text-left transition-all hover:border-blue-300 hover:bg-blue-50/30"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-gradient-to-br group-hover:from-blue-500 group-hover:to-cyan-500 group-hover:text-white">
                          <i className={`fas ${chip.icon} text-xs`} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-zinc-900">{chip.label}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">{chip.msg}</p>
                        </div>
                      </div>
                      <i className="fas fa-arrow-right shrink-0 text-[11px] text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((m) =>
                  m.role === 'user' ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-blue-500 to-cyan-500 px-4 py-3 text-white">
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                        {m.attachments && m.attachments.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {m.attachments.map((att, idx) =>
                              att.isImage && att.dataUrl ? (
                                <img
                                  key={`${att.name}-${idx}`}
                                  src={att.dataUrl}
                                  alt={att.name}
                                  className="h-16 w-16 rounded-lg object-cover ring-1 ring-white/30"
                                />
                              ) : (
                                <span
                                  key={`${att.name}-${idx}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold"
                                >
                                  <i className="fas fa-file text-[10px]" />
                                  {att.ext || 'FILE'}
                                </span>
                              )
                            )}
                          </div>
                        )}
                        <p className="mt-1.5 text-right text-[10px] text-blue-100/90">
                          {m.timestamp}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div key={m.id} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-obsidian-950 text-xs text-cyan-300">
                        <i className="fas fa-robot" />
                      </span>
                      <div
                        className={`min-w-0 flex-1 rounded-2xl rounded-tl-sm border px-4 py-3.5 ${
                          m.error
                            ? 'border-rose-200 bg-rose-50 text-rose-800'
                            : 'border-slate-200/80 bg-white text-slate-800'
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-zinc-900">StudyMate AI</span>
                          <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                        </div>

                        {m.loading ? (
                          <div className="flex items-center gap-1.5 py-2">
                            <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                            <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                            <span className="cm-typing-dot h-2 w-2 rounded-full bg-blue-500" />
                          </div>
                        ) : (
                          <BotMessageContent text={m.text || ''} />
                        )}

                        {!m.loading && m.text && (
                          <div className="mt-2.5 flex justify-end border-t border-slate-100 pt-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(m.id, m.text)}
                              title="Copy response"
                              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600"
                            >
                              <i
                                className={`fas ${copiedId === m.id ? 'fa-check text-emerald-500' : 'fa-copy'}`}
                              />
                              {copiedId === m.id ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Modern Floating Composer */}
        <div className="px-4 pb-4 pt-2 sm:px-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="mx-auto max-w-3xl"
          >
            {selectedFiles.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-2">
                {selectedFiles.map((item, idx) => (
                  <div
                    key={`${item.file.name}-${idx}`}
                    className="relative flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600"
                  >
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      (item.file.name.split('.').pop() || '').toUpperCase()
                    )}
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] text-white hover:bg-rose-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div
              className={`rounded-3xl border bg-white p-3 transition-all ${
                validationError
                  ? 'border-rose-400 ring-4 ring-rose-500/10'
                  : 'border-slate-200/90 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10'
              }`}
            >
              <textarea
                rows={2}
                placeholder={
                  validationError
                    ? 'Please enter a message first…'
                    : 'Ask StudyMate anything… (Enter to send, Shift+Enter for new line)'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                className="w-full resize-none bg-transparent px-1.5 py-0.5 text-sm text-zinc-900 outline-none placeholder:text-slate-400"
              />

              <div className="mt-2 flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                  >
                    <i className="fas fa-paperclip text-[11px]" />
                    <span>Attach</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>

                <button
                  type="submit"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-all ${
                    isGenerating
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400'
                  }`}
                >
                  <i className={`fas ${isGenerating ? 'fa-stop' : 'fa-paper-plane'} text-[11px]`} />
                  <span>{isGenerating ? 'Stop' : 'Send'}</span>
                </button>
              </div>
            </div>

            <p className="mt-2 text-center text-[11px] text-slate-400">
              AI can make mistakes. Double-check important academic information.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
