import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { geminiService, ChatMessage } from '../services/geminiService';
import { FullSupplyChainOptimizationResult, InputPayload } from '../types/supplyChain';

interface AiCopilotProps {
  isOpen: boolean;
  onClose: () => void;
  payload: InputPayload;
  optimizationResult: FullSupplyChainOptimizationResult;
}

const QUICK_PROMPTS = [
  'Why is there a chicken shortfall today?',
  'How will tomorrow’s rain impact orders?',
  'What is our highest-risk spoilage item?',
  'How do we maximize ROI with Supplier A?',
];

export const AiCopilot: React.FC<AiCopilotProps> = ({
  isOpen,
  onClose,
  payload,
  optimizationResult,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: `👋 **Hello Chef & General Manager!** I'm NostraRant, your AI Supply Chain Strategist. I have analyzed your ${payload.prediction_day_of_week} forecast for **${payload.restaurant.name}**. How can I assist your kitchen operations today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [executiveBrief, setExecutiveBrief] = useState<string>('');
  const [isLoadingBrief, setIsLoadingBrief] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !executiveBrief) {
      loadExecutiveBrief();
    }
  }, [isOpen, payload, optimizationResult]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const loadExecutiveBrief = async () => {
    setIsLoadingBrief(true);
    try {
      const brief = await geminiService.generateExecutiveBrief(payload, optimizationResult.items);
      setExecutiveBrief(brief);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingBrief(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsTyping(true);

    try {
      const replyText = await geminiService.askCopilot(
        query,
        payload,
        optimizationResult.items
      );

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
          text: `⚠️ Unable to process query at this time. Heuristic baseline: Keep safety stocks at +20% for ${payload.prediction_day_of_week}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-slate-900 border-l border-white/10 shadow-2xl flex flex-col animate-slideLeft">
      
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-slate-950/90">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black shadow-glow-emerald">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              NostraRant AI Supply Advisor
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                Online
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Context-Aware Kitchen & Purveyor Strategy</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        
        {/* Executive Operational Brief Card */}
        <div className="bg-slate-950/70 border border-white/10 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Shift Executive Brief
            </span>
            <button
              onClick={loadExecutiveBrief}
              disabled={isLoadingBrief}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
              title="Regenerate Brief"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingBrief ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {isLoadingBrief ? (
            <div className="py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Analyzing order patterns & weather matrices...</span>
            </div>
          ) : (
            <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {executiveBrief}
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Quick Strategic Inquiries
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="text-[11px] bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-all text-left cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Chat History */}
        <div className="space-y-3 pt-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-500 text-black font-medium rounded-tr-none'
                    : 'bg-slate-800/90 text-slate-200 border border-white/10 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center space-x-2 bg-slate-800/60 text-slate-400 text-xs px-3 py-2 rounded-xl w-fit">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
              <span className="text-[11px] ml-1">Analyzing supply factors...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

      </div>

      {/* Drawer Input Footer */}
      <div className="p-4 border-t border-white/10 bg-slate-950/90">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Ask anything (e.g. adjust orders for storm, negotiate prices)..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 bg-slate-900 border border-white/10 text-white rounded-xl px-3.5 py-2.5 text-xs focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isTyping}
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black transition-all shadow-glow-emerald disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
