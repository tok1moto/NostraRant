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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0E131F] border border-white/[0.06] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col neu-raised overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-[#0B0F17]/90">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl neu-well text-cyan-400 border border-cyan-500/20">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
                NostraRant JSON AI Engine Interface
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-md neu-well text-emerald-400 border border-emerald-500/20">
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
            className="p-1.5 rounded-lg neu-btn text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-[#0B0F17]/60 border-b border-white/[0.04] text-xs">
          <div className="flex items-center space-x-2 neu-well p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('output')}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                activeTab === 'output'
                  ? 'neu-btn-active text-emerald-400 shadow-inner'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              AI Output JSON
            </button>
            <button
              onClick={() => setActiveTab('input')}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                activeTab === 'input'
                  ? 'neu-btn-active text-cyan-400 shadow-inner'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Input Payload
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleCopy(activeTab === 'output' ? outputJsonText : inputJsonText)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl neu-btn text-slate-200 text-xs font-medium cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-6 overflow-y-auto font-mono text-xs bg-[#0B0F17]">
          {activeTab === 'output' ? (
            <div className="relative">
              <div className="absolute top-2 right-2 text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold neu-well-sm px-2.5 py-1 rounded-md border border-white/[0.05]">
                item_id: {primaryItemResult.item_id || 'CHICKEN_BREAST'}
              </div>
              <pre className="p-4 rounded-xl neu-well text-emerald-300 overflow-x-auto leading-relaxed selection:bg-emerald-500/20">
                {outputJsonText}
              </pre>
            </div>
          ) : (
            <div className="space-y-3">
              {jsonError && (
                <div className="p-3 rounded-xl neu-well border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{jsonError}</span>
                </div>
              )}
              <textarea
                value={inputJsonText}
                onChange={(e) => setInputJsonText(e.target.value)}
                rows={18}
                className="w-full p-4 rounded-xl neu-input text-cyan-300 leading-relaxed font-mono text-xs"
                placeholder="Paste your JSON input payload here..."
              />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.05] bg-[#0B0F17]/90">
          <div className="text-[11px] text-slate-400 font-mono">
            {activeTab === 'output' ? (
              <span>Schema: <code>prediction</code>, <code>inventory_analysis</code>, <code>recommendation</code>, <code>risk_assessment</code>.</span>
            ) : (
              <span>Modify JSON payload to simulate custom kitchen scenarios.</span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {activeTab === 'input' && (
              <>
                <button
                  onClick={handleLoadCurrentInput}
                  className="px-3.5 py-1.5 rounded-xl neu-btn text-slate-300 text-xs font-medium cursor-pointer"
                >
                  Reset to Baseline
                </button>
                <button
                  onClick={handleExecuteCustomJson}
                  className="flex items-center space-x-1.5 px-4 py-1.5 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-black" />
                  <span>Run Custom Forecast</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl neu-btn text-white text-xs font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
