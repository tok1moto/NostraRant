import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowUp,
  Plus,
  RotateCcw,
  Mic,
  BarChart3,
  Bell,
  Sliders,
  TrendingUp,
  FileText,
  AlertTriangle,
  Leaf,
  ChefHat,
  Cpu,
} from 'lucide-react';
import { geminiService, ChatMessage } from '../services/geminiService';
import { FullSupplyChainOptimizationResult, InputPayload, DataAnomaly } from '../types/supplyChain';

interface AiCopilotProps {
  isOpen: boolean;
  onClose: () => void;
  payload: InputPayload;
  optimizationResult: FullSupplyChainOptimizationResult;
  anomalies?: DataAnomaly[];
  onOpenJsonModal?: () => void;
}

const STRATEGY_PILLS = [
  { label: 'Analyze Shortfalls', query: 'Which items have the highest stockout shortfall today and why?', icon: AlertTriangle },
  { label: 'Audit Inconsistencies', query: 'Audit our ground-truth data and summarize any detected pricing anomalies or operational risks.', icon: Sparkles },
  { label: 'Weather Surge', query: 'How does today’s weather and temperature impact our diner demand?', icon: TrendingUp },
  { label: 'Optimize PO Spend', query: 'How can we optimize our purchase order quantities to maximize ROI?', icon: BarChart3 },
  { label: 'Reduce Spoilage', query: 'What is our highest risk spoilage ingredient and how do we prevent waste?', icon: Leaf },
  { label: 'Executive Brief', query: 'Summarize the overall executive brief for this shift in bullet points.', icon: FileText },
];

export const AiCopilot: React.FC<AiCopilotProps> = ({
  isOpen,
  onClose,
  payload,
  optimizationResult,
  anomalies = [],
  onOpenJsonModal,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [typingStep, setTypingStep] = useState<string>('Analyzing demand velocity...');
  const [executiveBrief, setExecutiveBrief] = useState<string>('');
  const [isLoadingBrief, setIsLoadingBrief] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'brief'>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !executiveBrief) {
      loadExecutiveBrief();
    }
  }, [isOpen, payload, optimizationResult, anomalies]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, activeTab]);

  const loadExecutiveBrief = async () => {
    setIsLoadingBrief(true);
    try {
      const brief = await geminiService.generateExecutiveBrief(payload, optimizationResult.items, anomalies);
      setExecutiveBrief(brief);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingBrief(false);
    }
  };

  const handleResetSession = () => {
    setMessages([]);
    setInputQuery('');
    setActiveTab('chat');
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query) return;

    setActiveTab('chat');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsTyping(true);
    setTypingStep('Synthesizing kitchen variables & inventory...');

    const stepTimer = setTimeout(() => {
      setTypingStep('Calculating Bayesian safety margins...');
    }, 600);

    try {
      const [replyText] = await Promise.all([
        geminiService.askCopilot(query, payload, optimizationResult.items, anomalies),
        new Promise((res) => setTimeout(res, 750)),
      ]);

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: `Unable to process query at this time. Heuristic advice: Maintain standard safety buffers for ${payload.prediction_day_of_week}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      clearTimeout(stepTimer);
      setIsTyping(false);
    }
  };

  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-2 text-xs leading-relaxed">
        {lines.map((line, lIdx) => {
          if (!line.trim()) return <div key={lIdx} className="h-1" />;

          if (line.startsWith('### ') || line.startsWith('## ')) {
            return (
              <h4 key={lIdx} className="text-xs font-bold text-white tracking-tight pt-1 flex items-center gap-1.5 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                {line.replace(/^###?\s*/, '')}
              </h4>
            );
          }

          const isBullet = line.startsWith('- ') || line.startsWith('* ');
          const content = isBullet ? line.slice(2) : line;

          const parts = content.split(/(\*\*.*?\*\*)/g);

          return (
            <div key={lIdx} className={isBullet ? 'flex items-start space-x-2 pl-1' : ''}>
              {isBullet && <span className="text-emerald-400 mt-1 text-[8px]">●</span>}
              <p className="text-slate-200">
                {parts.map((part, pIdx) => {
                  if (part.startsWith('**') && part.endsWith('**')) {
                    return (
                      <strong key={pIdx} className="text-white font-semibold">
                        {part.slice(2, -2)}
                      </strong>
                    );
                  }
                  return part;
                })}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      
      {/* Backdrop overlay (click to close) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-fadeIn cursor-pointer"
      />

      {/* Sidebar Panel Container */}
      <div className="relative w-full sm:w-[480px] md:w-[500px] h-full p-2.5 sm:p-3.5 z-10 flex flex-col animate-slideLeft">
        
        {/* Main Iridescent Double-Bezel Frame */}
        <div className="relative w-full h-full rounded-[2.25rem] p-[1.5px] bg-gradient-to-b from-cyan-400 via-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_60px_-15px_rgba(99,102,241,0.4)] flex flex-col overflow-hidden">
          
          {/* Inner Dark Frosted Core */}
          <div className="w-full h-full rounded-[calc(2.25rem-1.5px)] bg-[#0C101A]/95 dark:bg-[#0A0D15]/95 backdrop-blur-3xl flex flex-col overflow-hidden relative">
            
            {/* 1. Top Navigation Header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/[0.06] shrink-0">
              
              {/* Left AI Agent Pill */}
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.5)]">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-white tracking-tight">AI Agent</span>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                    v2.5
                  </span>
                </div>
              </div>

              {/* Right Action Controls */}
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={handleResetSession}
                  className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="New Session"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'brief' ? 'chat' : 'brief')}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    activeTab === 'brief' ? 'text-emerald-400 bg-emerald-500/15' : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                  title="Executive Shift Brief"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Close Sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2. Quick Contextual Nodes Strip */}
            <div className="px-5 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-white/[0.04] bg-white/[0.01] shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[10px] font-mono text-cyan-300 shrink-0">
                <BarChart3 className="w-3 h-3 text-cyan-400" />
                <span>Analytics</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[10px] font-mono text-amber-300 shrink-0">
                <Bell className="w-3 h-3 text-amber-400" />
                <span>Alerts</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[10px] font-mono text-purple-300 shrink-0">
                <Sliders className="w-3 h-3 text-purple-400" />
                <span>Buffers</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[10px] font-mono text-emerald-300 shrink-0">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span>Velocity</span>
              </div>
            </div>

            {/* 3. Scrollable Center Content Area */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              
              {/* Mode A: Executive Brief Dossier */}
              {activeTab === 'brief' ? (
                <div className="space-y-3.5 animate-fadeIn">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Shift Executive Intelligence
                    </span>
                    <button
                      onClick={loadExecutiveBrief}
                      disabled={isLoadingBrief}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className={`w-3 h-3 ${isLoadingBrief ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>

                  {isLoadingBrief ? (
                    <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-3">
                      <Cpu className="w-6 h-6 animate-spin text-emerald-400" />
                      <span className="font-mono text-xs">Synthesizing Bayesian safety models...</span>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md">
                      {renderFormattedText(executiveBrief || 'No executive brief loaded.')}
                    </div>
                  )}

                  <button
                    onClick={() => setActiveTab('chat')}
                    className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Return to Strategy Chat</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              ) : messages.length === 0 ? (
                /* Mode B: Zero-State Hero Section (Photo 2 Reference Match) */
                <div className="flex flex-col items-center justify-center text-center pt-3 pb-2 space-y-4 animate-fadeIn">
                  
                  {/* Glowing Center Orb Avatar */}
                  <div className="relative">
                    <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-indigo-500/30 via-purple-500/40 to-pink-500/30 flex items-center justify-center ring-1 ring-white/20 shadow-[0_0_35px_rgba(168,85,247,0.35)]">
                      <Sparkles className="w-8 h-8 text-indigo-200 animate-pulse" />
                    </div>
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#0C101A]" />
                  </div>

                  {/* Greeting & Headline */}
                  <div>
                    <p className="text-xs font-medium text-slate-400 tracking-wide">
                      Hello, Chef & General Manager!
                    </p>
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                      How can I help?
                    </h2>
                  </div>

                  {/* Strategy Action Pills Grid */}
                  <div className="w-full grid grid-cols-2 gap-2 pt-1">
                    {STRATEGY_PILLS.map((pill, idx) => {
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(pill.query)}
                          className="group flex items-center justify-between px-3 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 transition-all duration-200 text-left cursor-pointer"
                        >
                          <span className="text-[11px] font-medium text-slate-300 group-hover:text-white truncate pr-1">
                            {pill.label}
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                        </button>
                      );
                    })}
                  </div>

                </div>
              ) : (
                /* Mode C: Active Conversation Stream */
                <div className="space-y-3.5 animate-fadeIn">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      {msg.sender === 'ai' && (
                        <div className="flex items-center space-x-1.5 mb-1 px-1">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
                            <Sparkles className="w-2.5 h-2.5 text-white" />
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 font-semibold">NostraRant AI</span>
                        </div>
                      )}

                      <div
                        className={`max-w-[90%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-gradient-to-tr from-emerald-600 to-teal-700 text-white font-medium rounded-tr-none shadow-lg'
                            : 'bg-white/[0.04] text-slate-200 rounded-tl-none border border-white/[0.08] backdrop-blur-md shadow-md'
                        }`}
                      >
                        {msg.sender === 'ai' ? (
                          renderFormattedText(msg.text)
                        ) : (
                          <div className="whitespace-pre-line">{msg.text}</div>
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                    </div>
                  ))}

                  {/* High-End Animated Typing Loader */}
                  {isTyping && (
                    <div className="flex flex-col items-start space-y-1.5 animate-fadeIn">
                      <div className="flex items-center space-x-1.5 px-1">
                        <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center animate-pulse">
                          <Sparkles className="w-2.5 h-2.5 text-white" />
                        </div>
                        <span className="text-[10px] font-mono text-indigo-300 font-semibold">Thinking...</span>
                      </div>

                      <div className="flex items-center space-x-2.5 bg-[#141A28] border border-indigo-500/20 text-slate-300 text-xs px-4 py-3 rounded-2xl rounded-tl-none shadow-lg">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.18s]" />
                          <div className="w-2 h-2 rounded-full bg-pink-400 animate-bounce [animation-delay:0.36s]" />
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 animate-pulse">
                          {typingStep}
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}

            </div>

            {/* 4. Docked Island Input Toolbar */}
            <div className="p-3.5 pt-2 shrink-0 bg-[#0C101A]/95 border-t border-white/[0.04]">
              <div className="rounded-2xl bg-[#141926]/95 border border-white/[0.08] p-2.5 shadow-xl backdrop-blur-xl">
                
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                >
                  {/* Input Text Field */}
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Ask anything..."
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    className="w-full bg-transparent text-white text-xs px-2 py-1 placeholder:text-slate-500 focus:outline-none"
                  />

                  {/* Action Bar */}
                  <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/[0.05]">
                    
                    {/* Left Quick Buttons & Brand Pill */}
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (onOpenJsonModal) onOpenJsonModal();
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        title="Inspect Prompt JSON"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendMessage('What is our highest risk spoilage item?')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        title="Quick Query"
                      >
                        <Mic className="w-3.5 h-3.5" />
                      </button>

                      {/* Brand Badge */}
                      <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.06] text-[10px] font-mono text-slate-300">
                        <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
                        <span>nostrarant.ai</span>
                      </div>
                    </div>

                    {/* Circular Send Button with Up Arrow */}
                    <button
                      type="submit"
                      disabled={!inputQuery.trim() || isTyping}
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-white text-slate-900 disabled:opacity-30 disabled:hover:bg-slate-100 flex items-center justify-center transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95 shrink-0"
                    >
                      <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                    </button>

                  </div>
                </form>

              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
