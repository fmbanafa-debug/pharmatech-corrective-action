import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Terminal, 
  Cpu, 
  FileText, 
  Zap,
  ChevronRight,
  Database,
  Search,
  BookOpen,
  Lock,
  Unlock,
  Settings
} from 'lucide-react';

// --- ARCHITECTURE NOTE ---
// To be 100% secure for your SFDA stakeholders:
// 1. Create a file in your project: /api/audit.js
// 2. Move the API fetch logic there.
// 3. Set the GEMINI_API_KEY in Vercel Dashboard, NOT in the frontend code.
// --------------------------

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

  // Secure Fetch Logic
  const fetchAI = async (prompt) => {
    setLoading(true);
    try {
      // If proxyMode is on, we hit our own Vercel /api/ route which holds the secret key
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
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || "AI Engine Timeout. Check your Secure Proxy settings.";
    } catch (err) {
      return `Security Error: ${err.message}. Ensure your Vercel /api/audit route is deployed.`;
    } finally {
      setLoading(false);
    }
  };

  const generateSOPDraft = async () => {
    const prompt = `Based on SFDA clause ${activeBlock.clauses.join(', ')} and our status: "${userInput}", draft a high-level SOP structure and 3 specific audit evidence items.`;
    const result = await fetchAI(prompt);
    setAiResponse(result);
    setAuditLog([{ type: 'SOP Draft', block: activeBlock.title, timestamp: new Date().toLocaleTimeString() }, ...auditLog]);
  };

  const simulateInspection = async () => {
    const prompt = `Roleplay as an SFDA inspector. Ask 3 tough questions regarding ${activeBlock.title}. Provide the 'ideal' answer based on Saudi law.`;
    const result = await fetchAI(prompt);
    setAiResponse(result);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Dynamic Header */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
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
        
        {/* Left Column: Security & Modules */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Security Control Panel */}
          {showConfig && (
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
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

          <p className="text-[10px] font-bold text-slate-500 mt-6 px-2 uppercase">Modules</p>
          {AUDIT_BLOCKS.map((block) => (
            <button
              key={block.id}
              onClick={() => setActiveBlock(block)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all border ${
                activeBlock.id === block.id 
                ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              {block.icon}
              <span className="text-sm font-semibold">{block.title}</span>
            </button>
          ))}
        </div>

        {/* Right Column: Interaction */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Current Focus: <span className="text-blue-500">{activeBlock.title}</span></h2>
              <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono tracking-tighter">
                REF: {activeBlock.clauses.join(', ')}
              </span>
            </div>

            <textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="What is your current status for this clause? (e.g. 'We haven't started documentation for sterilized storage')..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 min-h-[160px] focus:ring-2 focus:ring-blue-600 outline-none text-slate-300 placeholder:text-slate-700 mb-6"
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={generateSOPDraft}
                disabled={loading || (!apiKey && !proxyMode)}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all"
              >
                {loading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <BookOpen className="w-5 h-5" />}
                Build SOP Strategy
              </button>
              <button 
                onClick={simulateInspection}
                disabled={loading || (!apiKey && !proxyMode)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all border border-slate-700"
              >
                <Zap className="w-5 h-5 text-yellow-500" />
                Start Mock Audit
              </button>
            </div>
          </div>

          {aiResponse && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 prose prose-invert prose-blue max-w-none animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-6">
                <Cpu className="text-blue-500 w-6 h-6" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Virtual Auditor Response</span>
              </div>
              <div className="text-slate-300 whitespace-pre-wrap font-light tracking-wide leading-relaxed">
                {aiResponse}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
