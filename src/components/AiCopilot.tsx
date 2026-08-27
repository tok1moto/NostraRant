import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Bot,
  Send,
  Sparkles,
  RefreshCw,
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
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#0E131F] border-l border-white/[0.05] neu-raised flex flex-col animate-slideLeft">
      
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] bg-[#0B0F17]/95">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl neu-well text-emerald-400 border border-emerald-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2 tracking-tight">
              NostraRant AI Supply Advisor
              <span className="text-[9px] font-mono px-2 py-0.2 rounded-md neu-well text-emerald-400 font-semibold border border-emerald-500/20">
                Online
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Context-Aware Kitchen & Purveyor Strategy</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg neu-btn text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        
        {/* Executive Operational Brief Card */}
        <div className="neu-well rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Shift Executive Brief
            </span>
            <button
              onClick={loadExecutiveBrief}
              disabled={isLoadingBrief}
              className="text-slate-400 hover:text-white p-1 rounded-md neu-well-sm cursor-pointer"
              title="Regenerate Brief"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingBrief ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {isLoadingBrief ? (
            <div className="py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
              <span className="font-mono text-[11px]">Analyzing supply matrices...</span>
            </div>
          ) : (
            <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {executiveBrief}
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Strategic Inquiries
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="text-[11px] neu-btn text-slate-300 hover:text-white px-2.5 py-1 rounded-lg text-left cursor-pointer"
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
                className={`max-w-[90%] p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'neu-btn-primary font-medium rounded-tr-none'
                    : 'neu-card text-slate-200 rounded-tl-none border border-white/[0.05]'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
              </div>
              <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center space-x-2 neu-well text-slate-400 text-xs px-3 py-2 rounded-xl w-fit">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
              <span className="text-[10px] font-mono ml-1">Analyzing supply factors...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

      </div>

      {/* Drawer Input Footer */}
      <div className="p-4 border-t border-white/[0.05] bg-[#0B0F17]/95">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Ask AI strategists anything..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 neu-input text-white rounded-xl px-3.5 py-2.5 text-xs"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isTyping}
            className="p-2.5 rounded-xl neu-btn-primary disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
};
