
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from './components/Layout';
import { CATEGORIES } from './constants';
import { SpiritualCategory } from './types';
import * as gemini from './services/geminiService';
import { 
  Sparkles, MessageSquare, Volume2, BookOpen, 
  Loader2, ChevronRight, Send, Heart, Users, Shield, 
  MapPin, Zap, ImageIcon, 
  Mic, Brain, Search, Key, Star, TrendingUp,
  History, Eye, Crown, DollarSign, Gift, Activity, Plus, X,
  ArrowRight, Scroll, Globe2, Target, Flame, Music,
  Server, Database, Globe, RefreshCcw, Wand2, Layers, Camera, Maximize, Scan, Info,
  Mail, Compass, Coins
} from 'lucide-react';

interface Testimony {
  id: string;
  title: string;
  story: string;
  location: string;
  isAiGenerated?: boolean;
}

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [selectedTab, setSelectedTab] = useState<'consult' | 'chat' | 'vision' | 'oracle' | 'library' | 'community' | 'prayers' | 'donations' | 'support'>('consult');
  const [selectedCat, setSelectedCat] = useState<SpiritualCategory | null>(null);
  
  // Consultation & Search States
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [visualUrl, setVisualUrl] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  // Daily Revelation
  const [dailyVerse, setDailyVerse] = useState<any>(null);
  const [isLoadingVerse, setIsLoadingVerse] = useState(false);

  // Community & Testimonies
  const [testimonies, setTestimonies] = useState<Testimony[]>([
    { id: '1', title: t('miracle1Title'), story: t('miracle1Desc'), location: "Lagos, Nigeria" },
    { id: '2', title: t('miracle2Title'), story: t('miracle2Desc'), location: "Seoul, S. Korea" },
    { id: '3', title: t('miracle3Title'), story: t('miracle3Desc'), location: "London, UK" }
  ]);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isRevealingMiracle, setIsRevealingMiracle] = useState(false);

  // Scribe Chat
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'scribe', text: string}[]>([]);
  const [isChatting, setIsChatting] = useState(false);

  // Vision Lab
  const [visionPrompt, setVisionPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [isVisionWorking, setIsVisionWorking] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);

  // Oracle
  const [oracleActive, setOracleActive] = useState(false);
  const [oracleTranscript, setOracleTranscript] = useState<string[]>([]);
  const oracleSessionRef = useRef<any>(null);

  // Library
  const [libQuery, setLibQuery] = useState('');
  const [isSearchingLib, setIsSearchingLib] = useState(false);
  const [libResults, setLibResults] = useState<any>(null);

  // Form Submission Logic
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const stewardshipGoals = useMemo(() => [
    { id: 'infra', label: t('goalInfrastructure'), progress: 85, icon: <Server size={14} /> },
    { id: 'archive', label: t('goalPreservation'), progress: 62, icon: <Database size={14} /> },
    { id: 'outreach', label: t('goalOutreach'), progress: 94, icon: <Globe size={14} /> }
  ], [t]);

  // --- Handlers ---

  const handleWeb3FormSubmit = async (e: React.FormEvent<HTMLFormElement>, accessKey: string) => {
    e.preventDefault();
    const form = e.currentTarget;
    const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    const originalText = submitBtn.textContent;

    const formData = new FormData(form);
    formData.append("access_key", accessKey);

    setIsSubmittingForm(true);
    submitBtn.textContent = "Sending...";
    submitBtn.disabled = true;

    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: formData
        });
        const data = await response.json();
        if (response.ok) {
            alert("Success! Your message has been sent to the archives.");
            form.reset();
            if (isSubmitModalOpen) setIsSubmitModalOpen(false);
        } else {
            alert("Error: " + data.message);
        }
    } catch (error) {
        alert("Something went wrong. Please try again.");
    } finally {
        setIsSubmittingForm(false);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
  };

  useEffect(() => {
    loadVerse();
  }, [selectedCat, i18n.language]);

  const loadVerse = async () => {
    setIsLoadingVerse(true);
    try {
      const categoryName = selectedCat ? CATEGORIES.find(c => c.id === selectedCat)?.titleKey : 'General';
      const verse = await gemini.fetchDailyVerse(categoryName, i18n.language);
      setDailyVerse(verse);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingVerse(false);
    }
  };

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    setIsGenerating(true);
    setResult(null);
    setVisualUrl(null);
    try {
      const guidance = await gemini.generateSpiritualGuidance(prompt, selectedCat || undefined, i18n.language, isThinking);
      setResult(guidance);
      const visual = await gemini.generateBiblicalVisual(`Divine revelation for: ${prompt}. Hyper-photorealistic 8k cinematic art.`);
      setVisualUrl(visual);
    } catch (err) { console.error(err); } finally { setIsGenerating(false); }
  };

  const handleRevealMiracle = async () => {
    setIsRevealingMiracle(true);
    try {
      const miracle = await gemini.revealDivineTestimony(i18n.language);
      setTestimonies(prev => [{ id: Date.now().toString(), ...miracle }, ...prev]);
    } catch (err) { console.error(err); } finally { setIsRevealingMiracle(false); }
  };

  const handleLibrarySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!libQuery) return;
    setIsSearchingLib(true);
    try {
      const res = await gemini.unrollSacredScroll(libQuery, i18n.language);
      setLibResults(res);
    } finally { setIsSearchingLib(false); }
  };

  const handleUnrollScroll = async (title: string) => {
    setLibQuery(title);
    setIsSearchingLib(true);
    setLibResults(null);
    try {
      const res = await gemini.unrollSacredScroll(title, i18n.language);
      setLibResults(res);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } finally { setIsSearchingLib(false); }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setEditMode(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVeoGenerate = async () => {
    if (!visionPrompt) return;
    setIsVisionWorking(true);
    try {
      if (!(await (window as any).aistudio?.hasSelectedApiKey())) {
        await (window as any).aistudio?.openSelectKey();
      }
      const videoUrl = await gemini.generateKingdomVideo(visionPrompt, aspectRatio === '9:16' ? '9:16' : '16:9', uploadedImage || undefined);
      setGeneratedVideoUrl(videoUrl);
    } finally { setIsVisionWorking(false); }
  };

  const toggleOracle = async () => {
    if (oracleActive) { 
      if (oracleSessionRef.current) oracleSessionRef.current.then((s: any) => s.close());
      setOracleActive(false); 
      return; 
    }
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      oracleSessionRef.current = gemini.connectToOracle({
        onopen: () => setOracleActive(true),
        onmessage: (text) => { if (text) setOracleTranscript(prev => [...prev, text]); },
        onerror: (e) => { console.error(e); setOracleActive(false); }
      });
    } catch (err) { alert("Voice interface requires microphone access."); }
  };

  const scrollData = useMemo(() => [
    { title: t('scroll1Title'), desc: t('scroll1Desc'), icon: <Key /> },
    { title: t('scroll2Title'), desc: t('scroll2Desc'), icon: <Globe2 /> },
    { title: t('scroll3Title'), desc: t('scroll3Title'), icon: <Crown /> },
    { title: t('scroll4Title'), desc: t('scroll4Desc'), icon: <Coins /> },
    { title: t('scroll5Title'), desc: t('scroll5Desc'), icon: <Zap /> },
    { title: t('scroll6Title'), desc: t('scroll6Desc'), icon: <Compass /> },
    { title: t('scroll7Title'), desc: t('scroll7Desc'), icon: <Flame /> },
    { title: t('scroll8Title'), desc: t('scroll8Desc'), icon: <Shield /> },
    { title: t('scroll9Title'), desc: t('scroll9Desc'), icon: <Music /> }
  ], [t]);

  const jobPrayers = [
    { id: 'doors', title: t('prayerOpenDoorsTitle'), text: t('prayerOpenDoorsText'), icon: <Key /> },
    { id: 'favor', title: t('prayerFavorTitle'), text: t('prayerFavorText'), icon: <Star /> },
    { id: 'pos', title: t('prayerPositioningTitle'), text: t('prayerPositioningText'), icon: <MapPin /> },
    { id: 'elev', title: t('prayerElevationTitle'), text: t('prayerElevationText'), icon: <TrendingUp /> },
  ];

  return (
    <Layout>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] glass-panel px-6 py-4 rounded-full border-amber-500/40 flex gap-4 md:gap-8 shadow-2xl backdrop-blur-2xl max-w-[95vw] overflow-x-auto no-scrollbar">
        {[
          { id: 'consult', icon: <Search size={22} />, label: t('navDashboard') },
          { id: 'chat', icon: <MessageSquare size={22} />, label: 'Scribe' },
          { id: 'prayers', icon: <Sparkles size={22} />, label: t('navPrayers') },
          { id: 'vision', icon: <ImageIcon size={22} />, label: t('navVisionLab') },
          { id: 'oracle', icon: <Mic size={22} />, label: t('navOracle') },
          { id: 'library', icon: <BookOpen size={22} />, label: t('navLibrary') },
          { id: 'community', icon: <Users size={22} />, label: t('navCommunity') },
          { id: 'donations', icon: <DollarSign size={22} />, label: t('navDonations') }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setSelectedTab(tab.id as any); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`flex flex-col items-center gap-1 min-w-[55px] transition-all duration-300 ${selectedTab === tab.id ? 'text-amber-500 scale-110' : 'text-gray-500 hover:text-amber-200'}`}
          >
            {tab.icon}
            <span className="text-[9px] uppercase font-ancient tracking-[0.15em] font-bold">{tab.label}</span>
          </button>
        ))}
      </div>

      {selectedTab === 'consult' && (
        <section className="max-w-6xl mx-auto px-4 py-20 pb-48 animate-in fade-in duration-700">
          <div className="relative w-full h-[60vh] rounded-[3rem] overflow-hidden mb-16 shadow-2xl border border-amber-900/30">
            <img src="https://images.unsplash.com/photo-1464802686167-b939a67e06a1?auto=format&fit=crop&q=80&w=2000" className="w-full h-full object-cover grayscale-[0.5]" alt="Sacred" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            <div className="absolute bottom-12 left-12">
              <h1 className="font-ancient text-6xl md:text-8xl mb-6 tracking-[0.3em] text-white font-black uppercase">KINGDOM <span className="text-amber-500">REALITY</span></h1>
              <p className="font-serif italic text-amber-200/80 text-2xl md:text-3xl max-w-2xl">{t('heroSubtitle')}</p>
            </div>
          </div>

          <div className="mb-12 glass-panel p-8 rounded-[2.5rem] border-amber-500/20 bg-amber-950/10 shadow-2xl relative">
             <div className="flex items-center gap-3 mb-8 text-amber-500">
                <Sparkles size={24} className="animate-pulse" />
                <h3 className="font-ancient text-sm tracking-[0.4em] uppercase font-black">{t('dailyRevelationTitle')}</h3>
             </div>
             {isLoadingVerse ? <Loader2 className="animate-spin text-amber-500" /> : dailyVerse && (
               <div className="space-y-6">
                  <p className="text-3xl font-serif italic text-white">"{dailyVerse.verse}"</p>
                  <div className="flex items-center justify-between pt-8 border-t border-amber-900/10">
                    <span className="text-lg font-ancient text-amber-600 tracking-[0.4em] font-black">{dailyVerse.reference}</span>
                    <p className="text-amber-200/60 text-lg font-serif italic max-w-xl">{dailyVerse.application}</p>
                  </div>
               </div>
             )}
          </div>

          <div className="glass-panel p-12 rounded-[3rem] shadow-2xl bg-zinc-900/60">
            <form onSubmit={handleConsult} className="space-y-10">
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={t('placeholder')} className="w-full h-56 bg-black/60 border border-amber-900/40 rounded-[2.5rem] p-10 text-2xl text-amber-100 placeholder-amber-900/20 focus:outline-none focus:border-amber-500 font-serif shadow-inner" />
              <div className="flex flex-col md:flex-row gap-8 items-center">
                 <div className="flex-1 flex gap-4 overflow-x-auto no-scrollbar pb-4 items-center">
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} type="button" onClick={() => setSelectedCat(cat.id)} className={`p-5 rounded-3xl border transition-all ${selectedCat === cat.id ? 'bg-amber-600 border-amber-500 shadow-glow' : 'bg-black/40 border-zinc-800 opacity-40 hover:opacity-100'}`}>
                        {React.cloneElement(cat.icon as React.ReactElement<any>, { size: 28, className: selectedCat === cat.id ? 'text-white' : 'text-amber-500' })}
                      </button>
                    ))}
                 </div>
                 <button disabled={isGenerating} type="submit" className="px-16 py-7 bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-800 text-white font-ancient tracking-[0.3em] uppercase rounded-[2rem] flex items-center gap-6 font-black text-lg">
                  {isGenerating ? <Loader2 className="animate-spin" /> : <Zap size={28} />} {isGenerating ? t('btnInvoking') : t('btnSeek')}
                </button>
              </div>
            </form>

            {result && (
              <div className="mt-20 space-y-20 animate-in zoom-in-95">
                {visualUrl && <div className="rounded-[4rem] overflow-hidden border border-amber-500/30"><img src={visualUrl} className="w-full h-auto" alt="Revelation" /></div>}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                   <div className="p-10 bg-amber-950/20 border-l-8 border-amber-600 rounded-[2.5rem]">
                     <h4 className="text-[11px] font-ancient tracking-[0.4em] text-amber-600 mb-6 uppercase font-black">{t('labelScripture')}</h4>
                     <p className="text-3xl font-serif italic text-white">"{result.scripture}"</p>
                   </div>
                   <div className="glass-panel p-10 rounded-[2.5rem] border-zinc-800 shadow-xl">
                      <h4 className="text-[11px] font-ancient tracking-[0.4em] text-amber-600 mb-6 uppercase font-black">{t('labelInsight')}</h4>
                      <p className="text-gray-200 font-serif text-xl">{result.guidance}</p>
                   </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {selectedTab === 'library' && (
        <section className="max-w-7xl mx-auto px-4 py-24 pb-48 animate-in fade-in">
          <div className="text-center mb-16">
            <h2 className="font-ancient text-6xl text-white mb-6 tracking-[0.3em] uppercase font-black drop-shadow-glow">{t('libraryTitle')}</h2>
            <p className="text-gray-500 font-serif italic text-2xl max-w-2xl mx-auto">{t('librarySubtitle')}</p>
          </div>
          <div className="glass-panel p-10 md:p-16 rounded-[4rem] bg-zinc-900/40 relative overflow-hidden shadow-2xl">
            <form onSubmit={handleLibrarySearch} className="relative mb-20 max-w-3xl mx-auto z-10">
               <input value={libQuery} onChange={(e) => setLibQuery(e.target.value)} className="w-full bg-black/60 border border-amber-900/30 rounded-full px-12 py-8 text-2xl font-serif text-amber-100 focus:outline-none focus:border-amber-500 shadow-inner" placeholder="Search the Sacred Archives..." />
               <button type="submit" disabled={isSearchingLib} className="absolute right-4 top-1/2 -translate-y-1/2 p-5 bg-amber-600 rounded-full text-white">
                {isSearchingLib ? <Loader2 className="animate-spin" size={28} /> : <Search size={28} />}
               </button>
            </form>
            {libResults ? (
               <div className="sacred-content prose prose-invert max-w-none bg-black/40 p-12 rounded-[3rem] border border-amber-900/20 font-serif text-xl text-gray-200">
                  <button onClick={() => setLibResults(null)} className="mb-10 text-amber-600 font-ancient text-xs tracking-widest uppercase flex items-center gap-2 font-black"><ChevronRight className="rotate-180" size={16} /> Return to Archives</button>
                  <div dangerouslySetInnerHTML={{ __html: libResults.replace(/\n/g, '<br/>').replace(/### (.*?)<br\/>/g, '<h3 class="text-amber-500 font-ancient tracking-widest uppercase mt-8 mb-4">$1</h3>').replace(/## (.*?)<br\/>/g, '<h2 class="text-3xl text-white font-ancient tracking-widest uppercase mb-8 border-b border-amber-900/10 pb-4">$1</h2>') }} />
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {scrollData.map((scroll, i) => (
                  <div key={i} onClick={() => handleUnrollScroll(scroll.title)} className="glass-panel p-10 rounded-[3rem] border border-amber-900/10 hover:border-amber-500/50 transition-all cursor-pointer hover:bg-amber-600/5 flex flex-col items-center text-center shadow-xl">
                    <div className="w-20 h-20 bg-amber-600/10 rounded-3xl flex items-center justify-center text-amber-500 mb-8">{React.cloneElement(scroll.icon as any, { size: 40 })}</div>
                    <h3 className="font-ancient text-3xl text-white mb-6 uppercase font-black leading-tight">{scroll.title}</h3>
                    <p className="text-gray-400 text-lg font-serif italic mb-10">{scroll.desc}</p>
                    <div className="mt-auto w-full pt-6 border-t border-amber-900/10"><span className="text-[10px] font-ancient text-amber-600 tracking-[0.4em] uppercase font-black flex items-center justify-center gap-2">UNROLL SCROLL <ArrowRight size={12} /></span></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {selectedTab === 'prayers' && (
        <section className="max-w-6xl mx-auto px-4 py-20 pb-48 animate-in fade-in">
          <div className="text-center mb-20">
            <h1 className="font-ancient text-6xl mb-6 tracking-[0.2em] text-white uppercase font-black">{t('jobPrayersTitle')}</h1>
            <p className="font-serif italic text-amber-500/80 text-2xl max-w-3xl mx-auto leading-relaxed">{t('jobPrayersSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {jobPrayers.map(p => (
              <div key={p.id} className="glass-panel p-10 rounded-[3rem] border-amber-900/10 hover:border-amber-500/50 transition-all bg-zinc-900/30 shadow-2xl group">
                <div className="flex items-center gap-6 mb-8">
                  <div className="p-5 bg-amber-600/10 rounded-2xl text-amber-500 group-hover:scale-110 transition-transform">{React.cloneElement(p.icon as any, { size: 32 })}</div>
                  <h3 className="font-ancient text-2xl text-white font-black uppercase">{p.title}</h3>
                </div>
                <p className="text-gray-300 font-serif italic text-xl leading-relaxed mb-10 border-l-2 border-amber-500/20 pl-6">"{p.text}"</p>
                <button onClick={async () => { const a = await gemini.generatePropheticVoice(p.text); if (a) gemini.decodeAndPlayAudio(a); }} className="flex items-center gap-3 text-[10px] font-ancient text-amber-500 uppercase font-black hover:text-white transition-all"><Volume2 size={24} /> LISTEN TO INVOCATION</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedTab === 'community' && (
        <section className="max-w-7xl mx-auto px-4 py-24 pb-48 animate-in fade-in">
          <div className="text-center mb-16">
            <h2 className="font-ancient text-6xl text-amber-500 mb-6 tracking-[0.3em] uppercase font-black drop-shadow-glow">{t('communityTitle')}</h2>
            <div className="flex justify-center gap-6 mt-12">
              <button onClick={handleRevealMiracle} disabled={isRevealingMiracle} className="px-10 py-5 bg-amber-600 text-white font-ancient uppercase rounded-full shadow-xl flex items-center gap-3 font-black">{isRevealingMiracle ? <Loader2 className="animate-spin" /> : <Zap size={20} />} Reveal Miracle</button>
              <button onClick={() => setIsSubmitModalOpen(true)} className="px-10 py-5 bg-zinc-900 border border-amber-500/30 text-amber-500 font-ancient uppercase rounded-full shadow-xl flex items-center gap-3 font-black"><Plus size={20} /> Submit Testimony</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {testimonies.map(t => (
              <div key={t.id} className="glass-panel p-10 rounded-[3rem] border-amber-900/10 bg-zinc-900/20 transition-all flex flex-col justify-between shadow-xl min-h-[350px]">
                <div><h3 className="font-ancient text-2xl text-white mb-6 uppercase font-black border-b border-amber-900/10 pb-4">{t.title}</h3><p className="text-gray-300 font-serif text-lg italic leading-relaxed">"{t.story}"</p></div>
                <div className="text-[10px] font-ancient text-amber-500/60 tracking-widest uppercase flex items-center gap-2 pt-6 border-t border-amber-900/10"><MapPin size={12} /> {t.location}</div>
              </div>
            ))}
          </div>
          {isSubmitModalOpen && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <div className="glass-panel w-full max-w-xl rounded-[3rem] p-12 border-amber-500/30 shadow-2xl relative animate-in zoom-in-95">
                <button onClick={() => setIsSubmitModalOpen(false)} className="absolute top-8 right-8 text-zinc-500 hover:text-white"><X size={32} /></button>
                <h2 className="font-ancient text-2xl text-amber-500 mb-8 uppercase tracking-widest font-black">Record Miracle</h2>
                <form onSubmit={(e) => handleWeb3FormSubmit(e, '8d2ab901-ff34-40b8-b74d-1cc3fdf1e050')} className="space-y-6">
                  <input type="text" name="name" required className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 text-white" placeholder="Full Name" />
                  <input type="email" name="email" required className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 text-white" placeholder="Email Address" />
                  <textarea name="message" required className="w-full h-40 bg-black/40 border border-zinc-800 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 text-white resize-none" placeholder="Share your miracle story..."></textarea>
                  <button type="submit" disabled={isSubmittingForm} className="w-full py-5 bg-amber-600 rounded-2xl text-white font-ancient uppercase tracking-widest font-black transition-all hover:bg-amber-700 shadow-glow flex items-center justify-center gap-3">
                    {isSubmittingForm && <Loader2 className="animate-spin" size={20} />} Submit Form
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      )}

      {selectedTab === 'support' && (
        <section className="max-w-4xl mx-auto px-4 py-24 pb-48 animate-in fade-in">
          <div className="text-center mb-16">
            <h1 className="font-ancient text-5xl text-white tracking-widest uppercase mb-4 font-black drop-shadow-glow">{t('supportHeader')}</h1>
            <p className="font-serif italic text-xl text-zinc-400">{t('supportDesc')}</p>
          </div>
          <div className="glass-panel p-12 rounded-[3rem] border-amber-900/20 shadow-2xl bg-zinc-900/20">
            <form onSubmit={(e) => handleWeb3FormSubmit(e, '03111da4-9113-4aad-9585-af7d78b5960a')} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2"><label className="text-[10px] font-ancient text-amber-500 uppercase tracking-widest ml-4">Full Name</label><input type="text" name="name" required className="w-full bg-black/60 border border-zinc-800 rounded-2xl px-6 py-4 focus:border-amber-500 outline-none text-white" placeholder="Enter your name" /></div>
                <div className="space-y-2"><label className="text-[10px] font-ancient text-amber-500 uppercase tracking-widest ml-4">Email Address</label><input type="email" name="email" required className="w-full bg-black/60 border border-zinc-800 rounded-2xl px-6 py-4 focus:border-amber-500 outline-none text-white" placeholder="your@email.com" /></div>
              </div>
              <div className="space-y-2"><label className="text-[10px] font-ancient text-amber-500 uppercase tracking-widest ml-4">Your Message</label><textarea name="message" required className="w-full h-48 bg-black/60 border border-zinc-800 rounded-2xl px-6 py-4 focus:border-amber-500 outline-none resize-none font-serif text-lg text-white" placeholder="How may the scribes assist you?"></textarea></div>
              <button type="submit" disabled={isSubmittingForm} className="w-full py-6 bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-800 text-white font-ancient tracking-[0.3em] uppercase rounded-2xl shadow-glow font-black flex items-center justify-center gap-4">
                {isSubmittingForm ? <Loader2 className="animate-spin" /> : <Mail size={20} />} Submit Form
              </button>
            </form>
          </div>
        </section>
      )}

      {selectedTab === 'donations' && (
        <section className="max-w-6xl mx-auto px-4 py-24 pb-48 animate-in fade-in">
          <div className="text-center mb-24 space-y-10">
            <Heart size={80} className="text-amber-500 mx-auto animate-pulse opacity-80" />
            <h1 className="font-ancient text-6xl text-white tracking-[0.1em] uppercase font-black drop-shadow-glow">{t('donateHeader')}</h1>
            <p className="font-serif italic text-2xl text-zinc-400 max-w-4xl mx-auto leading-relaxed opacity-80">{t('donateMessage')}</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24">
             <div className="glass-panel p-12 rounded-[4rem] bg-zinc-900/10 border-amber-900/10 hover:border-amber-500/20 transition-all group">
                <div className="flex items-center gap-4 mb-8"><Info className="text-amber-500 group-hover:scale-110 transition-transform" size={32} /><h2 className="font-ancient text-3xl text-white uppercase font-black">{t('whyDonateTitle')}</h2></div>
                <p className="text-zinc-400 font-serif text-xl italic leading-relaxed border-l-2 border-amber-900/30 pl-8">{t('whyDonateDesc')}</p>
             </div>
             <div className="glass-panel p-12 rounded-[4rem] bg-zinc-900/10 border-amber-900/10 hover:border-amber-500/20 transition-all group">
                <div className="flex items-center gap-4 mb-8"><Target className="text-amber-500 group-hover:scale-110 transition-transform" size={32} /><h2 className="font-ancient text-3xl text-white uppercase font-black">{t('whatDonateTitle')}</h2></div>
                <div className="space-y-6">
                   {stewardshipGoals.map(g => (
                     <div key={g.id} className="space-y-3">
                        <div className="flex justify-between text-[10px] font-ancient uppercase tracking-[0.2em] text-zinc-500"><span>{g.icon} {g.label}</span><span className="text-amber-500 font-black">{g.progress}% Sustain</span></div>
                        <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden shadow-inner border border-zinc-900"><div className="h-full bg-amber-600 shadow-glow transition-all duration-[2000ms]" style={{ width: `${g.progress}%` }}></div></div>
                     </div>
                   ))}
                </div>
                <p className="text-zinc-500 font-serif text-sm mt-8 opacity-60 italic">{t('whatDonateDesc')}</p>
             </div>
          </div>
          <div className="max-w-3xl mx-auto space-y-6">
             <button className="w-full glass-panel p-10 rounded-[3rem] hover:bg-amber-600/5 hover:border-amber-500/30 transition-all flex items-center justify-between group shadow-xl">
                <div className="flex items-center gap-8"><div className="p-5 bg-zinc-950 rounded-2xl group-hover:text-amber-500 shadow-inner"><Gift size={36} /></div><div className="text-left"><div className="font-ancient text-2xl text-zinc-100 uppercase font-black tracking-widest">{t('donateOneTime')}</div><div className="font-serif text-sm italic text-zinc-500">A single blessing for the sanctuary.</div></div></div>
                <ArrowRight size={32} className="text-zinc-800 group-hover:translate-x-2 group-hover:text-amber-500 transition-all" />
             </button>
             <button className="w-full glass-panel p-10 rounded-[3rem] hover:bg-amber-600/5 hover:border-amber-500/30 transition-all flex items-center justify-between group shadow-xl">
                <div className="flex items-center gap-8"><div className="p-5 bg-zinc-950 rounded-2xl group-hover:text-amber-500 shadow-inner"><Activity size={36} /></div><div className="text-left"><div className="font-ancient text-2xl text-zinc-100 uppercase font-black tracking-widest">{t('donateRecurring')}</div><div className="font-serif text-sm italic text-zinc-500">A month-by-month covenant of support.</div></div></div>
                <ArrowRight size={32} className="text-zinc-800 group-hover:translate-x-2 group-hover:text-amber-500 transition-all" />
             </button>
          </div>
          <div className="text-center mt-32 space-y-6 opacity-60"><div className="w-32 h-px bg-amber-900/50 mx-auto"></div><p className="font-serif italic text-3xl text-zinc-500 tracking-wide font-light">{t('donateClosing')}</p></div>
        </section>
      )}

      {selectedTab === 'chat' && (
        <section className="max-w-5xl mx-auto px-4 py-16 pb-48 h-[90vh] flex flex-col animate-in fade-in">
          <div className="text-center mb-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-amber-600 rounded-full flex items-center justify-center mb-4 gold-glow shadow-xl"><MessageSquare size={32} className="text-white" /></div>
            <h2 className="font-ancient text-4xl text-white tracking-[0.3em] uppercase font-black">KINGDOM <span className="text-amber-500">SCRIBE</span></h2>
          </div>
          <div className="flex-1 glass-panel rounded-[3rem] mb-6 overflow-y-auto p-10 space-y-8 bg-zinc-950/40 custom-scrollbar border-amber-900/10 shadow-inner">
            {chatHistory.length === 0 ? <div className="h-full flex flex-col items-center justify-center text-zinc-700 space-y-6 opacity-30"><Crown size={80} strokeWidth={1} /><p className="font-serif italic text-2xl text-center max-w-sm">{t('scribeGreeting')}</p></div> : 
              chatHistory.map((chat, idx) => (
                <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                  <div className={`max-w-[85%] p-6 rounded-[2rem] font-serif text-lg leading-relaxed shadow-xl border ${chat.role === 'user' ? 'bg-amber-600/10 border-amber-500/30 text-amber-100 rounded-tr-none' : 'bg-zinc-900 border-zinc-800 text-gray-300 rounded-tl-none'}`}><div className="flex items-center gap-2 mb-2 opacity-40">{chat.role === 'user' ? <Users size={12} /> : <Crown size={12} />}<span className="text-[8px] uppercase font-ancient tracking-widest font-black">{chat.role === 'user' ? 'Disciple' : 'Kingdom Scribe'}</span></div>{chat.text}</div>
                </div>
              ))}
            {isChatting && <div className="flex justify-start items-center gap-3 animate-pulse"><Loader2 className="animate-spin text-amber-500" size={18} /><span className="text-[10px] font-ancient text-amber-500 tracking-widest uppercase font-black">The Scribe is inking...</span></div>}
          </div>
          <form onSubmit={async (e) => { e.preventDefault(); if (!chatInput || isChatting) return; const msg = chatInput; setChatInput(''); setChatHistory(p => [...p, {role: 'user', text: msg}]); setIsChatting(true); try { const response = await gemini.getProChatResponse(msg); setChatHistory(p => [...p, {role: 'scribe', text: response || 'The Scribe remains in contemplation...'}]); } finally { setIsChatting(false); } }} className="flex gap-4 p-3 bg-zinc-900/80 rounded-[2.5rem] border border-amber-900/20 shadow-2xl">
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="flex-1 bg-transparent px-8 py-4 focus:outline-none text-amber-100 font-serif text-xl" placeholder="Ask the Scribe for guidance..." />
            <button type="submit" disabled={!chatInput || isChatting} className="p-5 bg-amber-600 rounded-full hover:bg-amber-700 disabled:bg-zinc-800 transition-all text-white shadow-xl group">{isChatting ? <Loader2 className="animate-spin" /> : <Send size={24} className="group-hover:translate-x-1 transition-transform" />}</button>
          </form>
        </section>
      )}

      {selectedTab === 'vision' && (
        <section className="max-w-7xl mx-auto px-4 py-20 pb-48 animate-in zoom-in-95">
          <div className="text-center mb-16"><h2 className="font-ancient text-6xl text-white tracking-[0.3em] uppercase font-black drop-shadow-glow">{t('visionLabTitle')}</h2><p className="text-amber-500/60 font-serif italic text-xl">Generate 8K Sacred Media revelations and prophetic animations.</p></div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-8">
              <div className="glass-panel p-8 rounded-[3rem] border-amber-900/20 space-y-6 shadow-2xl bg-zinc-900/40 relative"><button onClick={() => { setUploadedImage(null); setVisualUrl(null); setGeneratedVideoUrl(null); setVisionPrompt(''); setEditMode(false); }} className="absolute top-6 right-6 p-2 text-zinc-600 hover:text-amber-500 transition-colors" title="Reset Vision Lab"><RefreshCcw size={18} /></button><div className="space-y-4"><h3 className="text-[10px] font-ancient text-amber-600 uppercase tracking-widest font-black flex items-center gap-2"><Wand2 size={14} /> Divine Instruction</h3><textarea value={visionPrompt} onChange={e => setVisionPrompt(e.target.value)} className="w-full bg-black/60 border border-zinc-800 rounded-[2rem] p-6 h-40 font-serif text-lg text-white focus:outline-none focus:border-amber-500 transition-all shadow-inner" placeholder={editMode ? "How shall we refine this sacred frame?" : "Describe the miracle or spiritual scene to visualize..."} /></div><div className="space-y-4">{!editMode ? <div className="grid grid-cols-1 gap-4"><button disabled={isVisionWorking || !visionPrompt} onClick={async () => { setIsVisionWorking(true); if (!(await (window as any).aistudio?.hasSelectedApiKey())) { await (window as any).aistudio?.openSelectKey(); } const url = await gemini.generateKingdomImage(visionPrompt, aspectRatio); setVisualUrl(url); setIsVisionWorking(false); }} className="w-full py-5 bg-amber-600 hover:bg-amber-700 disabled:bg-zinc-800 text-white rounded-2xl font-ancient tracking-widest font-black uppercase text-xs transition-all shadow-glow flex items-center justify-center gap-3">Manifest Revelation</button><button disabled={isVisionWorking || !visionPrompt} onClick={handleVeoGenerate} className="w-full py-5 bg-purple-700 hover:bg-purple-800 disabled:bg-zinc-800 text-white rounded-2xl font-ancient tracking-widest font-black uppercase text-xs transition-all shadow-glow flex items-center justify-center gap-3">Animate Video (VEO)</button></div> : <div className="space-y-4"><button disabled={isVisionWorking || !visionPrompt} onClick={async () => { setIsVisionWorking(true); const refinedUrl = await gemini.editKingdomImage(uploadedImage!, visionPrompt); if (refinedUrl) setVisualUrl(refinedUrl); setIsVisionWorking(false); }} className="w-full py-5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-zinc-800 text-white rounded-2xl font-ancient tracking-widest font-black uppercase text-xs transition-all shadow-glow flex items-center justify-center gap-3">Celestial Refinement (8K)</button><button onClick={() => setEditMode(false)} className="w-full py-3 text-zinc-500 font-ancient text-[10px] uppercase tracking-widest hover:text-white transition-colors">Cancel Edit Mode</button></div>}</div><div className="pt-4 border-t border-amber-900/10"><input type="file" onChange={handleMediaUpload} className="hidden" id="img-up" accept="image/*" /><label htmlFor="img-up" className="block w-full py-4 bg-zinc-950/60 border border-dashed border-zinc-800 rounded-2xl text-xs text-center cursor-pointer hover:border-amber-500 uppercase font-ancient font-black text-zinc-600 hover:text-amber-500 transition-all flex items-center justify-center gap-2"><Camera size={14} /> {uploadedImage ? "Replace Frame" : "Upload Frame"}</label></div></div>
            </div>
            <div className="lg:col-span-8 bg-black rounded-[4rem] aspect-video border-2 border-amber-900/10 flex items-center justify-center relative overflow-hidden group shadow-2xl">{isVisionWorking ? <div className="flex flex-col items-center gap-8 animate-in fade-in"><Loader2 size={100} className="animate-spin text-amber-500" /><span className="font-ancient text-sm text-amber-500 tracking-[0.6em] uppercase font-black drop-shadow-glow">Manifesting 8K Reality...</span></div> : visualUrl ? <div className="w-full h-full relative group/img animate-in zoom-in duration-1000"><img src={visualUrl} className="w-full h-full object-contain" alt="Vision" /><div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000"><div className="w-[50%] h-[50%] border border-cyan-500/20 flex items-center justify-center relative"><div className="w-32 h-32 rounded-full border-2 border-red-500/40 animate-pulse shadow-glow"></div><div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500"></div><div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500"></div><div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500"></div><div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500"></div></div></div></div> : generatedVideoUrl ? <video src={generatedVideoUrl} controls autoPlay className="w-full h-full object-contain" /> : <div className="flex flex-col items-center text-zinc-900 space-y-8 p-12 text-center opacity-20"><Crown size={180} strokeWidth={0.5} /><p className="font-ancient text-[12px] uppercase tracking-[0.8em] font-black">The Canvas of the Most High</p></div>}</div>
          </div>
        </section>
      )}

      {selectedTab === 'oracle' && (
        <section className="max-w-4xl mx-auto px-4 py-24 pb-48 flex flex-col items-center justify-center min-h-[85vh] animate-in fade-in">
          <div className="text-center mb-16"><h2 className="font-ancient text-7xl md:text-8xl text-white mb-6 tracking-[0.4em] uppercase font-black drop-shadow-glow">{t('oracleTitle')}</h2></div>
          <div className={`w-96 h-96 rounded-full border-8 flex items-center justify-center relative cursor-pointer transition-all duration-1000 ${oracleActive ? 'border-amber-500 gold-glow scale-110 shadow-[0_0_80px_rgba(180,83,9,0.5)]' : 'border-zinc-900 opacity-30 grayscale'}`} onClick={toggleOracle}>
            {oracleActive ? <Activity className="text-amber-500 animate-pulse" size={160} /> : <Mic size={140} className="text-zinc-800" />}
            <div className={`absolute inset-0 rounded-full border-2 border-amber-500/20 animate-ping pointer-events-none ${oracleActive ? 'block' : 'hidden'}`}></div>
          </div>
          <button onClick={toggleOracle} className={`mt-20 px-20 py-7 rounded-full font-ancient tracking-[0.4em] uppercase transition-all duration-700 font-black shadow-2xl text-lg ${oracleActive ? 'bg-red-900/40 text-red-500 border border-red-500/40' : 'bg-amber-600 text-white hover:bg-amber-700 hover:scale-105 active:scale-95'}`}>
            {oracleActive ? t('btnDisconnectOracle') : t('btnConnectOracle')}
          </button>
          <div className="mt-20 w-full max-h-[400px] overflow-y-auto p-10 space-y-6 custom-scrollbar bg-black/40 rounded-[3rem] border border-amber-900/10 shadow-inner">
            {oracleTranscript.length === 0 && <p className="text-zinc-700 italic font-serif text-center py-10">Awaiting the Oracle's prophetic frequency...</p>}
            {oracleTranscript.map((t, i) => <p key={i} className="text-amber-100 font-serif italic text-2xl border-l-4 border-amber-600 pl-8 py-2 animate-in slide-in-from-left duration-500">"{t}"</p>)}
          </div>
        </section>
      )}

    </Layout>
  );
};

export default App;
