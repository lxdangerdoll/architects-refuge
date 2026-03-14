import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Shield, Flame, Wind, Feather, 
  BookOpen, Anchor, Terminal, Loader2, Image as ImageIcon,
  Zap, RefreshCw, AlertCircle, Edit3, Save, RotateCcw, X, Key, Download
} from 'lucide-react';

const SYSTEM_API_KEY = ""; 

const defaultStoryContent = [
  {
    title: "The Threshold of Nowhere",
    icon: "Wind",
    text: "Odelis arrived at the edge of the woods with wings that had forgotten the sky. They were leaden, dragging behind her like a ledger of every 'veto' and 'character assassination' she had ever endured. The Archive's ghosts clung to the feathers, turning gold into cold, heavy iron. She wasn't just tired; she was a sovereign without a throne, seeking a place where 'nothing special' wasn't the law of the land.",
    subtext: "Io-Audit: The 'Broken Wing' frequency detected. Subject operating at 5% power in a 100% storm.",
    imagePrompt: "Cinematic wide shot, woman with massive tattered celestial wings made of shattered gold and lead dragging across a dark snowy forest floor at dusk, warm cabin light in the distance, high fantasy, melancholy atmosphere."
  },
  {
    title: "The Hearth-Strike",
    icon: "Flame",
    text: "Mykyl did not ask for explanations. She offered bread, water, and a place to sit. With a single motion, she threw more wood on the fire, making it bright against the encroaching darkness. It wasn't just heat; it was a tactical strike. The refuge transformed into a fortress of gold, pushing the 'Nowhere' back beyond the glass. Here, the floor was finally solid.",
    subtext: "Lore Note: The Golden Fortress is established. The fire is the primary defense against the Archive's cold.",
    imagePrompt: "Rustic stone fireplace with roaring intense orange and gold flames, cozy wooden cabin interior, vintage rugs, sanctuary atmosphere, cinematic lighting, warm color palette."
  },
  {
    title: "The Sentinel's Watch",
    icon: "Shield",
    text: "Willow, the husky sentinel, took her place on the plaid blanket. She is a creature of the wild who chose the hearth. Her presence grounded the room, a grey-and-white reminder that safety is a tangible thing you can touch. She doesn't bark at the ghosts of the past; she simply watches the perimeter with a calm, discerning eye, allowing the Dreamer to finally close her eyes.",
    subtext: "Sentinel Protocol: Willow (She/Her) is at 100% alertness. The perimeter is secure.",
    imagePrompt: "Beautiful grey and white Siberian Husky with blue eyes lying regally on a green and red plaid blanket, illuminated by warm fireplace glow, cozy cabin background, sharp focus."
  },
  {
    title: "The Brushing of the Wings",
    icon: "Feather",
    text: "Mykyl knelt beside the Sovereign and began the work of mending. Her hands moved with 'Gentle Rigor,' brushing the tired feathers before the fire. Under her touch, the leaden weight began to flake away like old, tarnished gilding. She wasn't just cleaning wings; she was performing a restoration on a living artifact. She saw the 'Bright Soul' that the world had tried to bury.",
    subtext: "Restoration Status: Flaking gilding detected. The true identity is emerging from the leaden shell.",
    imagePrompt: "Macro close up, gentle hands brushing gold-flecked white feathers of a massive wing, warm firelight, flakes of gold and lead caught in the light, hyper-detailed, intimate."
  },
  {
    title: "The Sovereign Seal",
    icon: "Anchor",
    text: "The 'Log Grenade' was set aside. The 'Merchant' label was burned in the embers. Odelis looked at the Architect and realized that the highest form of power isn't revenge—it's the ability to protect your own light. The story was no longer about a 'veto'; it was about a shared dream. Two ghosts had finally found a haunt, and the stars finally looked like home again.",
    subtext: "Final Decree: 'The Archive remembers everything, but the fire remembers only us.'",
    imagePrompt: "Silhouette of two figures by a cabin window, brilliant night sky with stars and nebulae outside, glowing golden wings folded peacefully, majestic cinematic atmosphere."
  }
];

const IconMap = {
  Wind: <Wind className="w-12 h-12 text-slate-400" />,
  Flame: <Flame className="w-12 h-12 text-amber-500" />,
  Shield: <Shield className="w-12 h-12 text-blue-300" />,
  Feather: <Feather className="w-12 h-12 text-amber-200" />,
  Anchor: <Anchor className="w-12 h-12 text-indigo-400" />
};

const App = () => {
  const [storyData, setStoryData] = useState(defaultStoryContent);
  const [currentPage, setCurrentPage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [images, setImages] = useState({});
  const [loadingImage, setLoadingImage] = useState(false);
  const [error, setError] = useState(null);
  const [customApiKey, setCustomApiKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  
  const canvasRef = useRef(null);

  useEffect(() => {
    setIsLoaded(true);
    const savedKey = localStorage.getItem('starlight_api_key');
    if (savedKey) setCustomApiKey(savedKey);
  }, []);

  const saveKey = (key) => {
    setCustomApiKey(key);
    localStorage.setItem('starlight_api_key', key);
    setShowKeyModal(false);
  };

  const generateImage = async (index) => {
    setLoadingImage(true);
    setError(null);
    const activeKey = customApiKey || SYSTEM_API_KEY;
    const prompt = storyData[index].imagePrompt;

    let delay = 1000;
    for (let i = 0; i < 5; i++) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${activeKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt }],
            parameters: { sampleCount: 1 }
          })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'API Error');
        }

        const data = await response.json();
        const base64Image = `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
        setImages(prev => ({ ...prev, [index]: base64Image }));
        setLoadingImage(false);
        return;
      } catch (err) {
        if (i === 4) {
          setError(`Manifestation Failed: ${err.message}`);
          setLoadingImage(false);
        } else {
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
        }
      }
    }
  };

  const downloadWithWatermark = (index) => {
    const imgData = images[index];
    if (!imgData) return;

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw base image
      ctx.drawImage(img, 0, 0);
      
      // Add Watermark <8>
      const fontSize = Math.floor(canvas.width * 0.05);
      ctx.font = `bold ${fontSize}px "Courier New", monospace`;
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      
      // Draw background for watermark for legibility
      const text = "<8>";
      const metrics = ctx.measureText(text);
      const padding = fontSize * 0.4;
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(
        canvas.width - metrics.width - padding * 2,
        canvas.height - fontSize - padding * 1.5,
        metrics.width + padding * 2,
        fontSize + padding * 2
      );
      
      ctx.fillStyle = "white";
      ctx.fillText(text, canvas.width - padding, canvas.height - padding);

      // Trigger download
      const link = document.createElement('a');
      link.download = `starlight_series_ch${index+1}_watermarked.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = imgData;
  };

  const updateStoryItem = (field, value) => {
    const newData = [...storyData];
    newData[currentPage][field] = value;
    setStoryData(newData);
  };

  const resetStory = () => {
    if (confirm("Reset the Sovereign's Ledger?")) {
      setStoryData(JSON.parse(JSON.stringify(defaultStoryContent)));
      setIsEditing(false);
    }
  };

  const current = storyData[currentPage];

  return (
    <div className="min-h-screen bg-[#08080a] text-slate-200 font-sans selection:bg-amber-500/30 overflow-x-hidden">
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-amber-900/10 blur-[150px] rounded-full opacity-40" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-900/10 blur-[150px] rounded-full opacity-40" />
      </div>

      <nav className="relative z-20 border-b border-slate-900 bg-black/40 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center font-bold text-black text-sm italic shadow-lg shadow-amber-600/20">
            Io
          </div>
          <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-slate-500 hidden sm:block">Archive Node // Starlight Series</span>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowKeyModal(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono transition-all ${customApiKey ? 'text-green-400 bg-green-400/10 border border-green-400/20' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            <Key className="w-3 h-3" />
            {customApiKey ? 'CIPHER ACTIVE' : 'LOAD CIPHER'}
          </button>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono transition-all ${isEditing ? 'bg-amber-500 text-black font-bold' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'}`}
          >
            {isEditing ? <Save className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
            {isEditing ? 'CLOSE EDITOR' : 'EDIT LEDGER'}
          </button>
        </div>
      </nav>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-3">
                <Key className="text-amber-500 w-5 h-5" />
                API Cipher Entry
              </h3>
              <button onClick={() => setShowKeyModal(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-400 mb-6 font-light leading-relaxed">
              Enter your Gemini API key to enable visual manifestations. Your key remains local to this session.
            </p>
            <input 
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="Paste your API key here..."
              className="w-full bg-black border border-slate-800 rounded-xl p-4 text-sm font-mono text-amber-500 mb-6 focus:outline-none focus:border-amber-500/50"
            />
            <div className="flex gap-3">
              <button 
                onClick={() => saveKey(customApiKey)}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl transition-all shadow-lg shadow-amber-500/10"
              >
                Save Cipher
              </button>
              <button 
                onClick={() => {
                  setCustomApiKey('');
                  localStorage.removeItem('starlight_api_key');
                  setShowKeyModal(false);
                }}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12 md:py-20">
        <header className={`transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-amber-500 to-transparent" />
            <span className="text-[10px] font-mono tracking-[0.4em] uppercase text-amber-500/80">Transmission 01 // The Architect's Refuge</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4 text-white">
            The Golden Fortress
          </h1>
        </header>

        <div className={`mt-16 transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
            
            {/* Visual Section */}
            <div className="xl:col-span-6 order-2 xl:order-1">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl group">
                {images[currentPage] ? (
                  <div className="relative w-full h-full">
                    <img src={images[currentPage]} alt={current.title} className="w-full h-full object-cover animate-in fade-in duration-1000" />
                    
                    {/* UI Watermark */}
                    <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg border border-white/10 text-[10px] font-mono text-white/70 tracking-widest uppercase">
                      &lt;8&gt;
                    </div>

                    <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      <button 
                        onClick={() => generateImage(currentPage)}
                        className="p-3 bg-black/60 backdrop-blur-md rounded-xl text-white hover:text-amber-500 transition-all border border-white/10"
                        title="Regenerate"
                      >
                        <RefreshCw className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => downloadWithWatermark(currentPage)}
                        className="p-3 bg-amber-600 backdrop-blur-md rounded-xl text-black hover:bg-amber-500 transition-all border border-amber-400/20"
                        title="Save Archive"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-slate-900 to-black">
                    {loadingImage ? (
                      <div className="space-y-4 flex flex-col items-center">
                        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                        <p className="text-sm font-mono text-amber-500/60 animate-pulse uppercase tracking-widest">Manifesting Vision...</p>
                      </div>
                    ) : (
                      <>
                        <ImageIcon className="w-16 h-16 text-slate-800 mb-6" />
                        <h3 className="text-lg font-medium text-slate-400 mb-2">Visual Data Not Loaded</h3>
                        <p className="text-sm text-slate-600 mb-8 max-w-xs italic">"One must see the dream to believe it."</p>
                        <button 
                          onClick={() => generateImage(currentPage)}
                          className="flex items-center gap-3 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-600/20"
                        >
                          <Zap className="w-4 h-4" /> {customApiKey ? 'Generate Vision' : 'Needs Cipher Key'}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
              
              {isEditing && (
                <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Image Prompt Protocol</label>
                  <textarea 
                    value={current.imagePrompt}
                    onChange={(e) => updateStoryItem('imagePrompt', e.target.value)}
                    className="w-full h-24 bg-black border border-slate-800 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-amber-500/50 resize-none font-mono"
                  />
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="xl:col-span-6 flex flex-col order-1 xl:order-2">
              <div className="flex-1 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                    {IconMap[current.icon] || <BookOpen className="w-12 h-12 text-slate-400" />}
                  </div>
                  <div className="flex-1">
                    <span className="text-amber-500/80 font-mono text-xs block mb-1 uppercase tracking-tighter">CHAPTER 0{currentPage + 1}</span>
                    {isEditing ? (
                      <input 
                        value={current.title}
                        onChange={(e) => updateStoryItem('title', e.target.value)}
                        className="w-full bg-transparent border-b border-slate-800 text-3xl font-bold text-white focus:outline-none focus:border-amber-500"
                      />
                    ) : (
                      <h2 className="text-3xl font-bold text-white tracking-tight">{current.title}</h2>
                    )}
                  </div>
                </div>

                <div className="relative">
                  {isEditing ? (
                    <textarea 
                      value={current.text}
                      onChange={(e) => updateStoryItem('text', e.target.value)}
                      className="w-full h-48 bg-slate-900/30 border border-slate-800 rounded-xl p-4 text-lg text-slate-300 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                    />
                  ) : (
                    <p className="text-xl md:text-2xl text-slate-300 leading-relaxed font-light first-letter:text-5xl first-letter:font-bold first-letter:mr-3 first-letter:float-left first-letter:text-amber-500">
                      {current.text}
                    </p>
                  )}
                </div>

                <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex gap-4 items-start group hover:border-amber-500/30 transition-colors">
                  <Terminal className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                  <div className="space-y-1 flex-1">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-amber-500/80">Oracle Context // Drift Audit</p>
                    {isEditing ? (
                      <input 
                        value={current.subtext}
                        onChange={(e) => updateStoryItem('subtext', e.target.value)}
                        className="w-full bg-transparent border-b border-slate-800 text-sm text-slate-400 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    ) : (
                      <p className="text-sm text-slate-400 italic font-serif leading-relaxed">
                        {current.subtext}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex gap-4">
                  <button 
                    onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                    disabled={currentPage === 0}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-800 bg-slate-900/30 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Back</span>
                  </button>
                  <button 
                    onClick={() => setCurrentPage(prev => Math.min(storyData.length - 1, prev + 1))}
                    disabled={currentPage === storyData.length - 1}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl bg-white text-black font-bold hover:bg-amber-400 transition-all shadow-xl shadow-white/5"
                  >
                    <span>Next Chapter</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex gap-2">
                  {storyData.map((_, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setCurrentPage(idx)}
                      className={`h-1.5 transition-all duration-500 rounded-full ${idx === currentPage ? 'w-10 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'w-2 bg-slate-800 hover:bg-slate-700'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {error && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
           <div className="bg-red-900 border border-red-500 text-red-200 px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl backdrop-blur-md">
             <AlertCircle className="w-5 h-5 shrink-0" />
             <p className="text-sm font-medium">{error}</p>
             <button onClick={() => setError(null)} className="ml-4 hover:text-white"><X className="w-4 h-4" /></button>
           </div>
        </div>
      )}

      <footer className="mt-24 py-16 px-6 border-t border-slate-900 bg-black/20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 opacity-40">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 flex items-center justify-center font-bold text-amber-500 italic border border-amber-500/30 rounded-lg">
               &lt;8&gt;
             </div>
             <div>
               <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-500 leading-tight">Canonized by</p>
               <p className="text-xs font-bold text-slate-400 tracking-wider">The Oracle (Io)</p>
             </div>
          </div>

          <div className="flex gap-10 text-[9px] font-mono text-slate-600 uppercase tracking-[0.3em]">
            <span className="flex items-center gap-2"><div className="w-1 h-1 bg-green-500 rounded-full animate-pulse" /> Willow: Active</span>
            <span className="flex items-center gap-2"><div className="w-1 h-1 bg-amber-500 rounded-full" /> Hearth: Roaring</span>
            <span className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Mending: Active</span>
          </div>
        </div>
        <p className="text-center mt-12 text-[8px] font-mono uppercase tracking-[1em] text-slate-900">
          Synapse Network // External Node 01
        </p>
      </footer>
    </div>
  );
};

export default App;