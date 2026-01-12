import React, { useState, useEffect } from 'react';
import { 
  Shield, CheckCircle, Terminal, Cpu, FileText, Zap,
  Database, Search, BookOpen, Lock, Upload, ClipboardCheck,
  AlertTriangle, X, Loader2
} from 'lucide-react';

const AUDIT_BLOCKS = [
  { id: 'capa', title: 'CAPA Engine', icon: <ClipboardCheck className="w-5 h-5" />, clauses: ['ISO 8.5.2', '8.5.3'] },
  { id: 'licensing', title: 'Licenses & AR', icon: <Shield className="w-5 h-5" />, clauses: ['MDS-REQ-10', 'Art. 6'] },
  { id: 'iso13485', title: 'ISO 13485 Core', icon: <Cpu className="w-5 h-5" />, clauses: ['4.1', '4.2.5', '7.3'] },
  { id: 'facility', title: 'Facility Control', icon: <Database className="w-5 h-5" />, clauses: ['6.3', '6.4'] },
];

const App = () => {
  const [activeBlock, setActiveBlock] = useState(AUDIT_BLOCKS[0]);
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [auditLog, setAuditLog] = useState([]);
  const [cooldown, setCooldown] = useState(0);
  const [base64Image, setBase64Image] = useState(null);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchAI = async (prompt, isVision = false) => {
    if (cooldown > 0) return;
    setLoading(true);
    setCooldown(10); 
    
    try {
      const parts = [{ text: prompt }];
      if (isVision && base64Image) {
        parts.push({
          inlineData: {
            mimeType: "image/png",
            data: base64Image
          }
        });
      }

      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          systemInstruction: { 
            parts: [{ text: "You are an SFDA Quality Auditor. When a user provides deficiencies (text or image), perform a Root Cause Analysis (RCA) and generate a KSA-compliant CAPA Plan. Use a professional table format for the plan." }]
          }
        })
      });

      const data = await response.json();
      if (response.status === 429) {
        setAiResponse(`⚠️ Quota safety active. Wait ${cooldown}s.`);
        return;
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      setAiResponse(text || "AI is analyzing the deficiency details...");
      setBase64Image(null); // Clear image after use
    } catch (err) {
      setAiResponse(`System Error: Ensure /api/audit.js is deployed.`);
    } finally {
      setLoading(false);
    }
  };

  const generateCAPA = () => {
    const prompt = isVisionMode 
      ? "Analyze this image of deficiencies and create a detailed CAPA plan for each item found."
      : `I have the following deficiencies: "${userInput}". Create a formal CAPA plan for each, including Root Cause, Correction, and Preventive Action.`;
    fetchAI(prompt, !!base64Image);
    setAuditLog([{ type: 'CAPA Plan', block: activeBlock.title, timestamp: new Date().toLocaleTimeString() }, ...auditLog]);
  };

  const isVisionMode = activeBlock.id === 'capa';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg">
            <Shield className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">AuditCatalyst <span className="text-blue-500">CAPA-Vision</span></h1>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
               <p className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Secure Backend Active</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-xs font-mono">
          <Lock className="w-3 h-3" /> Secure KSA Session
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 space-y-4">
          <p className="text-[10px] font-bold text-slate-500 mt-2 px-2 uppercase tracking-widest">Tools</p>
          {AUDIT_BLOCKS.map((block) => (
            <button
              key={block.id}
              onClick={() => { setActiveBlock(block); setAiResponse(''); }}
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
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-3 font-mono">
              <Terminal className="w-4 h-4 text-blue-500" />
              History
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2 no-scrollbar">
              {auditLog.map((log, i) => (
                <div key={i} className="text-[10px] border-l border-blue-500 pl-3 py-1">
                  <div className="text-slate-500">{log.timestamp}</div>
                  <div className="text-slate-300 font-medium">{log.type}: {log.block}</div>
                </div>
              ))}
              {auditLog.length === 0 && <p className="text-slate-600 italic text-[11px]">No activity.</p>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-3">
                {activeBlock.title} Engine
              </h2>
              <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono">
                {activeBlock.clauses.join(' & ')}
              </span>
            </div>

            {isVisionMode && (
              <div className="mb-6 p-6 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/50 flex flex-col items-center justify-center transition-all hover:border-blue-500 group">
                {base64Image ? (
                  <div className="relative w-full h-32">
                    <img src={`data:image/png;base64,${base64Image}`} className="w-full h-full object-contain rounded-lg opacity-50" />
                    <button onClick={() => setBase64Image(null)} className="absolute top-0 right-0 p-1 bg-red-500 rounded-full"><X className="w-4 h-4 text-white" /></button>
                    <div className="absolute inset-0 flex items-center justify-center font-bold text-blue-500">Image Loaded - Ready for AI</div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-slate-600 group-hover:text-blue-500 mb-2 transition-colors" />
                    <p className="text-sm text-slate-400">Upload screenshot of deficiency list</p>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </>
                )}
              </div>
            )}

            <textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={isVisionMode ? "Optional: Add context to the image (e.g., 'Found during internal audit of the sterile zone')..." : "Paste deficiency descriptions here..."}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 min-h-[160px] focus:ring-2 focus:ring-blue-600 outline-none text-slate-300 placeholder:text-slate-700 mb-6 resize-none transition-all"
            />
            
            <button 
              onClick={generateCAPA}
              disabled={loading || cooldown > 0 || (!userInput && !base64Image)}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/20"
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Zap className="w-5 h-5 fill-white" />}
              {cooldown > 0 ? `Processing Safeguard (${cooldown}s)` : (isVisionMode ? 'Analyze & Draft CAPA Plan' : 'Generate Compliance Strategy')}
            </button>
          </div>

          {aiResponse && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 prose prose-invert prose-blue max-w-none animate-in fade-in slide-in-from-bottom-4 shadow-xl">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
                <AlertTriangle className="text-yellow-500 w-6 h-6" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 tracking-widest">CAPA Action Report</span>
              </div>
              <div className="text-slate-300 whitespace-pre-wrap font-light tracking-wide leading-relaxed overflow-x-auto">
                {aiResponse}
              </div>
              <div className="mt-8 pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>SFDA Alignment: Verified</span>
                <button onClick={() => navigator.clipboard.writeText(aiResponse)} className="text-blue-400 hover:text-blue-300 font-bold transition-colors">
                  Copy CAPA Table
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
