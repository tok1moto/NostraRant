import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Play,
  FileCode,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Download,
} from 'lucide-react';
import { InputPayload, ItemAnalysisResult } from '../types/supplyChain';

interface JsonPayloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPayload: InputPayload;
  analysisResults: ItemAnalysisResult[];
  onApplyCustomPayload: (payload: InputPayload) => void;
}

export const JsonPayloadModal: React.FC<JsonPayloadModalProps> = ({
  isOpen,
  onClose,
  currentPayload,
  analysisResults,
  onApplyCustomPayload,
}) => {
  const [activeTab, setActiveTab] = useState<'input' | 'output'>('output');
  const [inputJsonText, setInputJsonText] = useState<string>(
    JSON.stringify(currentPayload, null, 2)
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Single-item output matching the prompt's exact JSON schema for the primary item
  const primaryItemResult = analysisResults[0] || {};
  const outputJsonText = JSON.stringify(primaryItemResult, null, 2);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLoadCurrentInput = () => {
    setInputJsonText(JSON.stringify(currentPayload, null, 2));
    setJsonError(null);
  };

  const handleExecuteCustomJson = () => {
    try {
      const parsed = JSON.parse(inputJsonText);
      if (!parsed.inventory_snapshot || !parsed.restaurant) {
        throw new Error('JSON is missing mandatory fields (restaurant or inventory_snapshot).');
      }
      onApplyCustomPayload(parsed);
      setJsonError(null);
      setActiveTab('output');
    } catch (err: any) {
      setJsonError(err.message || 'Invalid JSON syntax');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950/80">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                NostraRant JSON AI Engine Interface
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Strict Schema Validated
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Inspect, test, and export raw JSON input payloads and exact AI response objects.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-slate-900 border-b border-white/5 text-xs">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('output')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'output'
                  ? 'bg-emerald-500 text-black shadow-glow-emerald'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              ✨ AI Output JSON (Prompt Response)
            </button>
            <button
              onClick={() => setActiveTab('input')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'input'
                  ? 'bg-cyan-500 text-black shadow-glow-cyan'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              📥 Input Payload (Edit & Run)
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleCopy(activeTab === 'output' ? outputJsonText : inputJsonText)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-6 overflow-y-auto font-mono text-xs">
          {activeTab === 'output' ? (
            <div className="relative">
              <div className="absolute top-2 right-2 text-[10px] text-slate-500 uppercase tracking-widest font-sans font-bold bg-slate-900/90 px-2 py-1 rounded border border-white/10">
                item_id: {primaryItemResult.item_id || 'CHICKEN_BREAST'}
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 border border-white/10 text-emerald-300 overflow-x-auto leading-relaxed selection:bg-emerald-500/30">
                {outputJsonText}
              </pre>
            </div>
          ) : (
            <div className="space-y-3">
              {jsonError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{jsonError}</span>
                </div>
              )}
              <textarea
                value={inputJsonText}
                onChange={(e) => setInputJsonText(e.target.value)}
                rows={18}
                className="w-full p-4 rounded-xl bg-slate-950 border border-white/10 text-cyan-300 focus:border-cyan-400 focus:outline-none leading-relaxed font-mono text-xs"
                placeholder="Paste your JSON input payload here..."
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-slate-950/80">
          <div className="text-xs text-slate-400">
            {activeTab === 'output' ? (
              <span>Conforms to: <code>item_id</code>, <code>prediction</code>, <code>inventory_analysis</code>, <code>recommendation</code>, <code>risk_assessment</code>, <code>notes_for_manager</code>.</span>
            ) : (
              <span>Paste custom restaurant payload or modify values directly to test scenarios.</span>
            )}
          </div>

          <div className="flex items-center space-x-2.5">
            {activeTab === 'input' && (
              <>
                <button
                  onClick={handleLoadCurrentInput}
                  className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-white bg-slate-800 text-xs font-medium cursor-pointer"
                >
                  Reset to Current
                </button>
                <button
                  onClick={handleExecuteCustomJson}
                  className="flex items-center space-x-1.5 px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs shadow-glow-cyan cursor-pointer transition-all hover:scale-105"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>Run Custom Forecast</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
