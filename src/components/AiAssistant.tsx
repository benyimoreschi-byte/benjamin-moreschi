import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Habit, UserProgress } from '../types';
import { MessageSquare, Sparkles, Send, Brain, HelpCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface AiAssistantProps {
  userProgress: UserProgress;
  themeColor: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiAssistant({ userProgress, themeColor }: AiAssistantProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'oraculo'>('chat');
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `¡Saludos, ${userProgress.name}! Soy tu Mentor Celestial de la Disciplina. He observado tus objetivos. Recuerda: "El principal obstáculo de la vida es la expectativa, que nos atrae al mañana y nos hace perder el hoy." ¿En qué flaqueza de la pereza deseas que batallemos hoy?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Oracle analysis state
  const [selectedHabit, setSelectedHabit] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isTyping) return;

    if (!textToSend) setInput('');

    const newMessages = [...messages, { role: 'user', content: text } as Message];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          userProgress
        }),
      });
      const data = await response.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      } else if (data.error) {
        setMessages((prev) => [...prev, { role: 'assistant', content: `El Olimpo de la IA está cargado temporalmente. Sabio consejo: toma un hábito simple hoy y hazlo ya.` }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `El Olimpo está incomunicado temporalmente. Recuerda enfocarte en completar hoy tu meta más simple.` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAnalyzeHabit = async () => {
    if (!selectedHabit || analyzing) return;
    setAnalyzing(true);
    setAnalysisResult('');

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProgress,
          targetHabitName: selectedHabit
        }),
      });
      const data = await response.json();
      if (data.analysis) {
        setAnalysisResult(data.analysis);
      } else {
        setAnalysisResult("La sabiduría cósmica recomienda fraccionar esta meta en un paso de solo 2 minutos hoy. Hazlo inmediatamente para romper el ciclo de parálisis.");
      }
    } catch (err) {
      setAnalysisResult("No pudimos consultar al oráculo celestial en este instante. Pero recuerda: la mejor solución al bloqueo de un hábito es dar el primer paso ridículamente pequeño hoy.");
    } finally {
      setAnalyzing(false);
    }
  };

  const QUICK_PROMPTS = [
    { text: 'Dame motivación de deidad', icon: '🔥' },
    { text: '¿Cómo venzo la procrastinación hoy?', icon: '🛡️' },
    { text: 'Dame un micro-paso de 2 minutos', icon: '⏰' },
  ];

  return (
    <div className="w-full flex flex-col h-[520px] bg-slate-950 rounded-3xl overflow-hidden border-2 border-slate-800">
      
      {/* Selector Tabs */}
      <div className="grid grid-cols-2 border-b-2 border-slate-800 bg-slate-900/40 p-1.5 gap-1.5 shrink-0">
        <button
          onClick={() => setActiveTab('chat')}
          className={`py-2 px-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'chat'
              ? 'bg-slate-900 text-slate-100 border border-slate-700/50 shadow-md'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <MessageSquare className="w-4 h-4" style={{ color: activeTab === 'chat' ? themeColor : undefined }} />
          Mentor de Disciplina
        </button>
        <button
          onClick={() => setActiveTab('oraculo')}
          className={`py-2 px-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'oraculo'
              ? 'bg-slate-900 text-slate-100 border border-slate-700/50 shadow-md'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <Brain className="w-4 h-4" style={{ color: activeTab === 'oraculo' ? themeColor : undefined }} />
          Oráculo de Hábitos
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col relative min-h-0">
        {activeTab === 'chat' ? (
          <>
            {/* Messages Viewport */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 pr-2 scrollbar-thin">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed font-semibold border ${
                      m.role === 'user'
                        ? 'bg-slate-900 text-slate-100 border-slate-700/50 rounded-br-none'
                        : 'bg-slate-900/50 text-slate-300 border-slate-800 rounded-bl-none'
                    }`}
                  >
                    {m.role === 'assistant' && (
                      <div className="flex items-center gap-1 mb-1 font-black text-amber-400 text-[10px] uppercase font-mono">
                        <Sparkles className="w-3.5 h-3.5" />
                        Dios Mentor
                      </div>
                    )}
                    <p className="whitespace-pre-line">{m.content}</p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/50 border border-slate-800 text-slate-500 rounded-2xl px-4 py-2 text-xs flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce delay-0" />
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce delay-300" />
                    <span className="ml-1 text-[10px] uppercase tracking-wider font-mono">El Mentor medita...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts helper */}
            <div className="px-4 py-2 border-t border-slate-900 bg-slate-900/10 flex gap-2 overflow-x-auto pb-2 shrink-0">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(qp.text)}
                  className="whitespace-nowrap py-1.5 px-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-850 text-slate-300 text-[10px] font-black flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                >
                  <span>{qp.icon}</span>
                  <span>{qp.text}</span>
                </button>
              ))}
            </div>

            {/* Input Form */}
            <div className="p-3 bg-slate-900/20 border-t-2 border-slate-800 flex gap-2 shrink-0">
              <input
                type="text"
                placeholder="Escribe un mensaje al Mentor..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-slate-900 border-2 border-slate-800 text-slate-100 placeholder-slate-500 rounded-2xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => handleSendMessage()}
                style={{ backgroundColor: themeColor }}
                className="p-3 rounded-2xl text-slate-950 font-black shadow active:scale-95 transition-transform"
              >
                <Send className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="text-center max-w-[280px] mx-auto mb-4">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center text-lg mx-auto mb-2">
                🔮
              </div>
              <h4 className="text-xs font-black text-slate-200">Oráculo del Olimpo</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Selecciona uno de tus hábitos y permite que la sabiduría celestial te explique por qué te cuesta completarlo y cómo vencerlo.
              </p>
            </div>

            {userProgress.habits.length === 0 ? (
              <div className="p-5 text-center bg-slate-900/40 border border-slate-800 rounded-2xl">
                <AlertCircle className="w-6 h-6 text-slate-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-400">Debes crear al menos un hábito para consultar al oráculo.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 font-mono tracking-wider">Elige el Hábito:</label>
                  <select
                    value={selectedHabit}
                    onChange={(e) => setSelectedHabit(e.target.value)}
                    className="w-full bg-slate-900 border-2 border-slate-800 text-slate-200 py-2.5 px-3 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="">-- Elige una meta --</option>
                    {userProgress.habits.map((h) => (
                      <option key={h.id} value={h.name}>
                        {h.category === 'estudiar' ? '📚' : h.category === 'ejercicio' ? '💪' : h.category === 'dormir' ? '🌙' : h.category === 'leer' ? '📖' : '⚡'} {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleAnalyzeHabit}
                  disabled={!selectedHabit || analyzing}
                  style={{ backgroundColor: selectedHabit ? themeColor : undefined }}
                  className="w-full py-2.5 rounded-xl font-black text-xs text-slate-950 bg-slate-800 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none active:scale-98 transition-all cursor-pointer"
                >
                  {analyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Consultando al Olimpo...
                    </>
                  ) : (
                    <>
                      Consultar Oráculo
                    </>
                  )}
                </button>

                {/* Analysis Result View */}
                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-2 mt-4 text-xs text-slate-300 leading-relaxed max-h-[190px] overflow-y-auto"
                  >
                    <div className="flex items-center gap-1 font-black text-[10px] text-purple-400 uppercase font-mono mb-1">
                      <Brain className="w-4 h-4" />
                      Análisis Celestial
                    </div>
                    <div className="whitespace-pre-line font-medium leading-relaxed">{analysisResult}</div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
