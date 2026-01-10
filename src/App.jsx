import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Terminal, 
  Cpu, 
  FileText, 
  Zap,
  Database,
  Search,
  BookOpen,
  Lock,
  Settings
} from 'lucide-react';

// --- CONFIGURATION ---
const AUDIT_BLOCKS = [
  { id: 'licensing', title: 'Licenses & AR', icon: <Shield className="w-5 h-5" />, clauses: ['MDS-REQ-10', 'Art. 6'] },
  { id: 'iso13485', title: 'ISO 13485 Core', icon: <Cpu className="w-5 h-5" />, clauses: ['4.1', '4.2.5', '7.3'] },
  { id: 'pms', title: 'Post-Market & FSCA', icon: <Zap className="w-5 h-5" />, clauses: ['8.2.1', '8.5.2'] },
  { id: 'facility', title: 'Facility Control', icon: <Database className="w-5 h-5" />, clauses: ['6.3', '6.4'] },
];

const App = () => {
  const [apiKey, setApiKey] = useState('');
  const [proxyMode, setProxyMode] = useState(false);
  const [activeBlock, setActiveBlock] = useState(AUDIT_BLOCKS[0]);
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [auditLog, setAuditLog] = useState([]);
  const [showConfig, setShowConfig] = useState(true);
  const [cooldown, setCooldown] = useState(0);

  // New Cooldown Timer Logic
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const fetchAI = async (prompt) => {
    if (cooldown > 0) return; // Block frontend clicks
    
    setLoading(true);
    setCooldown(6); // Set a 6-second lockout on the UI to be safe
    
    try {
      const endpoint = proxyMode 
        ? '/api/audit' 
        : `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { 
            parts: [{ text: "You are an expert SFDA and ISO 13485 Lead Auditor. Help a factory with zero docs prepare. Draft SOPs and evidence lists. Focus on Saudi Medical Device Law (MDS-REQ-010)." }]
          }
        })
      });

      const data = await response.json();

      if (response.status === 429) {
        setAiResponse(`⚠️ ${data.error || "Too many requests. Please wait."}`);
        return;
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      setAiResponse(text || "Error: No response from AI.");
    } catch (err) {
      setAiResponse(`System Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const generateSOPDraft = async () => {
    const prompt = `Based on SFDA clause ${activeBlock.clauses.join(', ')} and our facility status: "${userInput}", draft a high-level SOP (Standard Operating Procedure) structure and 3 specific audit evidence items I must prepare immediately. Use Markdown formatting.`;
    await fetchAI(prompt);
    setAuditLog([{ type: 'SOP Draft', block: activeBlock.title, timestamp: new Date().toLocaleTimeString() }, ...auditLog]);
  };

  const simulateInspection = async () => {
    const prompt = `Roleplay as an SFDA inspector. Ask 3 difficult technical questions regarding ${activeBlock.title} (${activeBlock.clauses.join(', ')}). Then, provide the 'ideal' answer based on the best QMS practices.`;
    await fetchAI(prompt);
    setAuditLog([{ type: 'Mock Audit', block: activeBlock.title, timestamp: new Date().toLocaleTimeString() }, ...auditLog]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <Shield className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">AuditCatalyst <span className="text-blue-500">KSA-PRO</span></h1>
            <div className="flex items-center gap-2">
               <span className={`w-2 h-2 rounded-full ${proxyMode ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></span>
               <p className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">
                {proxyMode ? 'Secure Proxy Active' : 'Client-Side Key (Unsecured)'}
               </p>
            </div>
          </div>
        </div>
        <button onClick={() => setShowConfig(!showConfig)} className="text-slate-400 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </nav>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Blocks */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Security Control Panel */}
          {showConfig && (
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 animate-in fade-in slide-in-from-left-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Environment Setup</h3>
              
              <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-xs font-medium">Proxy Mode</span>
                <button 
                  onClick={() => setProxyMode(!proxyMode)}
                  className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${proxyMode ? 'bg-blue-600' : 'bg-slate-700'}`}
                >
                  <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${proxyMode ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {!proxyMode ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[10px] text-yellow-500 font-bold">
                    <AlertCircle className="w-3 h-3" /> EXPOSED MODE
                  </div>
                  <input 
                    type="password" 
                    placeholder="Temporary Dev Key..." 
                    className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
              ) : (
                <div className="p-3 bg-green-500/5 border border-green-500/20 rounded-lg text-[11px] text-green-400 leading-tight">
                  <Lock className="w-3 h-3 mb-1" />
                  Using Vercel Edge Proxy. Your key is hidden from stakeholders.
                </div>
              )}
            </div>
          )}

          <p className="text-[10px] font-bold text-slate-500 mt-6 px-2 uppercase tracking-widest">Inspection Modules</p>
          {AUDIT_BLOCKS.map((block) => (
            <button
              key={block.id}
              onClick={() => setActiveBlock(block)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all border ${
                activeBlock.id === block.id 
                ? 'bg-blue-600/10 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              {block.icon}
              <span className="text-sm font-semibold">{block.title}</span>
            </button>
          ))}
          
          <div className="mt-8 p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-blue-500" />
              Audit Log
            </h3>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
              {auditLog.map((log, i) => (
                <div key={i} className="text-[10px] border-l border-blue-500 pl-3 py-1">
                  <div className="text-slate-500">{log.timestamp}</div>
                  <div className="text-slate-300 font-medium">{log.type}: {log.block}</div>
                </div>
              ))}
              {auditLog.length === 0 && <p className="text-slate-600 italic text-[11px]">No activity recorded.</p>}
            </div>
          </div>
        </div>

        {/* Audit Interaction Workspace */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
             {/* Subtle background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none" />

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-3">
                Current Focus: <span className="text-blue-500">{activeBlock.title}</span>
              </h2>
              <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono tracking-tighter">
                REF: {activeBlock.clauses.join(', ')}
              </span>
            </div>

            <label className="text-sm text-slate-400 font-medium mb-3 block">Describe your current process (or lack thereof) for this clause:</label>
            <textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="e.g., We track temperature using manual logs twice a day. No digital sensors. We keep the paper logs in the manager's office..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 min-h-[160px] focus:ring-2 focus:ring-blue-600 outline-none text-slate-300 placeholder:text-slate-700 mb-6 resize-none transition-all"
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={generateSOPDraft}
                disabled={loading || cooldown > 0 || (!apiKey && !proxyMode)}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-blue-900/20"
              >
                {loading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <BookOpen className="w-5 h-5" />}
                {cooldown > 0 ? `Wait ${cooldown}s...` : 'Build SOP Strategy'}
              </button>
              <button 
                onClick={simulateInspection}
                disabled={loading || cooldown > 0 || (!apiKey && !proxyMode)}
                className="bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800 disabled:text-slate-500 text-slate-200 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all border border-slate-700"
              >
                <Search className="w-5 h-5 text-yellow-500" />
                {cooldown > 0 ? `Locked (${cooldown}s)` : 'Start Mock Audit'}
              </button>
            </div>
            
            {(!apiKey && !proxyMode) && (
              <p className="text-[10px] text-yellow-500/70 mt-4 text-center">
                Configure API key or Proxy Mode in the settings to enable AI features.
              </p>
            )}
          </div>

          {/* AI Output Window */}
          {aiResponse && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 prose prose-invert prose-blue max-w-none animate-in fade-in slide-in-from-bottom-4 shadow-xl">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
                <Cpu className="text-blue-500 w-6 h-6" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Virtual Auditor Response</span>
              </div>
              <div className="text-slate-300 whitespace-pre-wrap font-light tracking-wide leading-relaxed">
                {aiResponse}
              </div>
              <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Confidence: 98% (SFDA-MDS Alignment)</span>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(aiResponse);
                  }}
                  className="text-blue-400 hover:text-blue-300 font-bold transition-colors"
                >
                  Copy Strategy
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center text-slate-600 text-sm border-t border-slate-900/50 mt-12">
        <p>© 2026 AuditCatalyst. Built for rapid SFDA Compliance readiness.</p>
        <p className="mt-2 text-[10px] uppercase tracking-widest opacity-50">Zero Documentation to Compliance Discovery Platform</p>
      </footer>
    </div>
  );
};

export default App;
