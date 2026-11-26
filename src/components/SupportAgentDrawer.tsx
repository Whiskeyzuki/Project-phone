import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { UI_TEXT } from '../utils/i18n';
import {
  buildSupportContextPayload,
  getQuickGuideTopics,
  getStarterQuestions,
  parseSupportAgentResponse,
  SupportAction,
  SupportAppContext,
  SupportChatMessage,
} from '../utils/supportAgent';

interface SupportAgentDrawerProps {
  appContext: SupportAppContext;
  onExecuteAction: (action: SupportAction) => void;
}

export function SupportAgentDrawer({
  appContext,
  onExecuteAction,
}: SupportAgentDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [panelTab, setPanelTab] = useState<'chat' | 'guide'>('chat');
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [userMessages, setUserMessages] = useState<SupportChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const copy = UI_TEXT[appContext.language].support;
  const quickTopics = getQuickGuideTopics(appContext.language);
  const starterQuestions = getStarterQuestions(appContext.language);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && panelTab === 'chat') {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [isOpen, panelTab, userMessages, isSending]);

  useEffect(() => {
    if (isOpen && panelTab === 'chat') {
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, panelTab]);

  const handleActionClick = (action: SupportAction) => {
    onExecuteAction(action);
    setIsOpen(false);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isSending) return;

    const userMsg: SupportChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...userMessages, userMsg];
    setUserMessages(nextHistory);
    setInputValue('');
    setIsSending(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 36000);

    try {
      const response = await fetch('/api/support-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: userMessages
            .filter((m) => !m.isError)
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          context: buildSupportContextPayload(appContext),
        }),
      });

      const json = (await response.json().catch(() => null)) as {
        reply?: unknown;
        suggestedActions?: unknown;
        error?: string;
      } | null;

      if (!response.ok) {
        const errorText =
          json?.error ||
          (appContext.language === 'en'
            ? 'The support chat service is currently unavailable.'
            : 'O serviço de apoio IA está indisponível neste momento.');
        setUserMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: `${copy.errorPrefix} ${errorText}`,
            isError: true,
          },
        ]);
        return;
      }

      const parsed = parseSupportAgentResponse(json);
      if (!parsed) {
        setUserMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: `${copy.errorPrefix} ${copy.errorFallbackHint}`,
            isError: true,
          },
        ]);
        return;
      }

      setUserMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: parsed.reply,
          actions: parsed.suggestedActions,
        },
      ]);
    } catch {
      setUserMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `${copy.errorPrefix} ${copy.errorFallbackHint}`,
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleResetChat = () => {
    setUserMessages([]);
    setInputValue('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden">
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={copy.panelTitle}
          data-testid="support-agent-panel"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(560px,76vh)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-panel-enter"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-900">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                {copy.panelTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {copy.panelSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {panelTab === 'chat' && userMessages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label={copy.resetChat}
                  title={copy.resetChat}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={copy.closeAria}
                data-testid="support-agent-close"
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Segmented Switch: Assistant Chat | Quick Guide */}
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div
              role="tablist"
              aria-label={copy.panelTitle}
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === 'chat'}
                data-testid="support-tab-chat"
                onClick={() => setPanelTab('chat')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  panelTab === 'chat'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.tabChat}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === 'guide'}
                data-testid="support-tab-guide"
                onClick={() => setPanelTab('guide')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  panelTab === 'guide'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.tabGuide}</span>
              </button>
            </div>
          </div>

          {panelTab === 'chat' ? (
            <>
              {/* Messages Area */}
              <div
                ref={scrollRef}
                aria-live="polite"
                className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-slate-50/50 dark:bg-slate-950/40"
              >
                {/* Welcome Message */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {copy.welcomeText}
                </div>

                {/* Starter Questions (only before first user turn) */}
                {userMessages.length === 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {copy.startersLabel}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {starterQuestions.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => void sendMessage(question)}
                          className="text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 rounded-lg transition-colors cursor-pointer"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conversation Thread */}
                {userMessages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed bg-blue-700 dark:bg-blue-600 text-white">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  if (msg.isError) {
                    const lastUserQuestion = [...userMessages]
                      .reverse()
                      .find((m) => m.role === 'user')?.text;
                    return (
                      <div
                        key={msg.id}
                        role="alert"
                        className="rounded-xl p-3.5 text-xs leading-relaxed bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 space-y-2.5"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle
                            className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{msg.text}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {lastUserQuestion && (
                            <button
                              type="button"
                              onClick={() => void sendMessage(lastUserQuestion)}
                              disabled={isSending}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-amber-700 hover:bg-amber-800 text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{copy.retryLast}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPanelTab('guide')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-amber-300 dark:border-amber-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{copy.openQuickGuide}</span>
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5"
                    >
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {msg.text}
                      </p>
                      {msg.actions && msg.actions.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-1.5">
                          {msg.actions.map((action, idx) => (
                            <button
                              key={`${msg.id}-act-${idx}`}
                              type="button"
                              onClick={() => handleActionClick(action)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>{action.label}</span>
                              <ArrowRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isSending && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                    {copy.sendingLabel}
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                onSubmit={handleSubmit}
                className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
              >
                <label htmlFor="support-agent-input" className="sr-only">
                  {copy.inputLabel}
                </label>
                <input
                  ref={inputRef}
                  id="support-agent-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  disabled={isSending}
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-700 dark:focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={isSending || inputValue.trim().length === 0}
                  aria-label={copy.sendAria}
                  data-testid="support-agent-send"
                  className="p-2.5 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-40 text-white rounded-lg transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            /* Quick Interactive Walkthrough Guide */
            <div
              data-testid="support-guide-list"
              className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50/50 dark:bg-slate-950/40"
            >
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pb-1">
                {copy.guideIntro}
              </p>
              {quickTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2"
                >
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {topic.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleActionClick(topic.action)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{topic.action.label}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Compact Launcher Button (<= 44px height) */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={copy.triggerAria}
          data-testid="support-agent-trigger"
          className="h-11 px-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-lg border border-slate-800 dark:border-blue-500 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {isOpen ? (
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{copy.triggerLabel}</span>
        </button>
      </div>
    </div>
  );
}
