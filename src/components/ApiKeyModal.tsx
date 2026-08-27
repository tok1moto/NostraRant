import React, { useState } from 'react';
import { X, Key, Sparkles, Check, ExternalLink, ShieldCheck } from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeyUpdated: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  onKeyUpdated,
}) => {
  const [apiKey, setApiKey] = useState<string>(geminiService.getApiKey() || '');
  const [saved, setSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSave = () => {
    geminiService.setApiKey(apiKey);
    setSaved(true);
    onKeyUpdated();
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  const handleClear = () => {
    geminiService.setApiKey('');
    setApiKey('');
    onKeyUpdated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0E131F] border border-white/[0.06] rounded-2xl w-full max-w-md neu-raised overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-[#0B0F17]/90">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl neu-well text-purple-400 border border-purple-500/20">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Google Gemini API Key</h3>
              <p className="text-xs text-slate-400">Enable live generative reasoning & copilot chat.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg neu-btn text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl neu-well text-purple-300 flex items-start gap-2.5 border border-purple-500/20">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-purple-400" />
            <span className="leading-relaxed">
              <strong>Optional:</strong> NostraRant runs completely offline with its built-in deterministic heuristic AI engine. Entering your Gemini API key activates live generative chat reasoning and custom executive synthesis!
            </span>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Gemini API Key</label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full neu-input rounded-xl p-3 text-xs font-mono"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-purple-400 hover:underline flex items-center gap-1"
            >
              <span>Get free Gemini API key</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Stored locally</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.05] bg-[#0B0F17]/90">
          <button
            onClick={handleClear}
            className="text-xs font-mono text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            Clear Key
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl neu-btn text-white text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Key</span>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
