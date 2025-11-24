import React, { useState, useEffect, useRef } from 'react';
import { 
  X, ShieldCheck, MessageSquare, Lightbulb, HeartPulse, ChevronRight, 
  Clock, Lock, Plus, Trash2, AlertTriangle, Menu, Wifi, WifiOff,
  Edit, Eye, EyeOff, Save, RotateCcw, Database, RefreshCw, 
  Calendar, AlertOctagon, Leaf, PartyPopper, Users, Vote, 
  CheckCircle, Loader2, LogOut, Image as ImageIcon, Monitor, 
  BarChart3, Activity, Battery, Zap, Search, Sun, Moon, Sunrise, 
  Eraser, CalendarDays, QrCode, ExternalLink, ArrowUpRight
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, addDoc, deleteDoc, updateDoc, onSnapshot, 
  doc, enableNetwork, setDoc, increment 
} from 'firebase/firestore';
import { 
  getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken 
} from 'firebase/auth';

// ==================================================================
// 🔩 CONFIGURAÇÃO (FIREBASE & GLOBALS)
// ==================================================================
// Substitua pelo seu config real se __firebase_config não estiver definido no ambiente
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {}; 
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const rawAppId = typeof __app_id !== 'undefined' ? __app_id : 'aura-central-v13';
const appId = rawAppId.replace(/[\/.]/g, '_'); 
const COLLECTION_NAME = 'campaigns'; 
const STATS_DOC = 'device_status'; 

// --- Helpers ---
const processUrl = (rawUrl) => {
  if (!rawUrl) return '';
  let finalUrl = rawUrl.trim();
  // Extração básica de src de iframe se o usuário colar o embed code inteiro
  if (finalUrl.includes('<iframe')) {
    const match = finalUrl.match(/src="([^"]+)"/);
    if (match && match[1]) finalUrl = match[1];
  }
  // Ajuste automático para MS Forms
  if (finalUrl.includes('forms.office.com') && !finalUrl.includes('embed=true')) {
    finalUrl += finalUrl.includes('?') ? '&embed=true' : '?embed=true';
  }
  return finalUrl;
};

const getGreeting = (date) => {
  const hour = date.getHours();
  if (hour < 12) return { text: "Bom dia", icon: Sunrise };
  if (hour < 18) return { text: "Boa tarde", icon: Sun };
  return { text: "Boa noite", icon: Moon };
};

const ICON_COMPONENTS = {
  ShieldCheck, MessageSquare, Lightbulb, HeartPulse, 
  Calendar, AlertOctagon, Leaf, PartyPopper, Users, Vote
};

const renderIcon = (iconKey, className, size = 24) => {
    const IconComponent = ICON_COMPONENTS[iconKey] || ShieldCheck;
    return <IconComponent size={size} className={className} />;
};

// --- Imagens de Fundo (Placeholders) ---
const BG_IMAGES = {
  ticket: "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=800&q=80",
  default: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  safety: "https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=800&q=80",
  culture: "https://images.unsplash.com/photo-1521737733338-9b97f8a878c8?auto=format&fit=crop&w=800&q=80",
  health: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80",
};

// ==================================================================
// 🧩 COMPONENTES VISUAIS (SUB-COMPONENTES)
// ==================================================================

// 1. Hero Card (Aura Digital - Branco)
const HeroCard = ({ greetingData, searchTerm, setSearchTerm, storageMode, isOnline }) => (
  <div className="relative h-full min-h-[400px] rounded-[2.5rem] overflow-hidden bg-white text-slate-900 shadow-2xl flex flex-col p-8 lg:p-10 border-l-[12px] border-orange-500 group">
     {/* Efeitos de Fundo Sutis */}
     <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
     <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-50 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

     {/* Conteúdo */}
     <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center gap-2 mb-6 text-orange-600 font-bold uppercase tracking-wider text-xs">
           <greetingData.icon size={18} /> {greetingData.text}
        </div>
        
        <div className="mb-8">
            <h1 className="text-5xl lg:text-6xl font-extrabold leading-[0.95] tracking-tight text-slate-900">
              AURA<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-orange-500">DIGITAL</span>
            </h1>
            <div className="w-16 h-2 bg-orange-500 rounded-full mt-6"></div>
        </div>

        {/* Busca */}
        <div className="relative group/search w-full mt-4">
           <input 
              type="text" 
              placeholder="Buscar..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full bg-slate-100 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl py-4 pl-12 pr-4 text-slate-800 placeholder-slate-400 outline-none transition-all shadow-inner font-medium" 
           />
           <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/search:text-orange-500 transition-colors"/>
        </div>

        {/* Status Footer */}
        <div className="mt-auto pt-8 flex items-center gap-3 opacity-70">
           <div className={`w-2.5 h-2.5 rounded-full ${storageMode === 'cloud' && isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
              {storageMode === 'cloud' && isOnline ? 'Conectado' : 'Modo Offline'}
           </span>
        </div>
     </div>
  </div>
);

// 2. Campaign Card (Glassmorphism Dark)
const CampaignCard = ({ item, onClick, onQrClick, isPreview = false }) => {
  const map = {
    orange: { text: "text-orange-400", bgIcon: "bg-orange-500/20", border: "border-orange-500/30", glow: "group-hover:shadow-orange-500/20" },
    blue:   { text: "text-blue-400",   bgIcon: "bg-blue-500/20",   border: "border-blue-500/30",   glow: "group-hover:shadow-blue-500/20" },
    green:  { text: "text-emerald-400",bgIcon: "bg-emerald-500/20",border: "border-emerald-500/30",glow: "group-hover:shadow-emerald-500/20" },
    rose:   { text: "text-rose-400",   bgIcon: "bg-rose-500/20",   border: "border-rose-500/30",   glow: "group-hover:shadow-rose-500/20" },
    indigo: { text: "text-indigo-400", bgIcon: "bg-indigo-500/20", border: "border-indigo-500/30", glow: "group-hover:shadow-indigo-500/20" },
    yellow: { text: "text-yellow-400", bgIcon: "bg-yellow-500/20", border: "border-yellow-500/30", glow: "group-hover:shadow-yellow-500/20" },
  };
  const theme = map[item.color] || map.blue;
  const bgImage = BG_IMAGES[item.bgType] || BG_IMAGES.default;

  return (
    <div
      onClick={!isPreview ? onClick : undefined}
      className={`
        group relative rounded-[2rem] overflow-hidden bg-[#1e293b] border border-white/5
        flex flex-col justify-end text-left w-full h-full min-h-[220px] transition-all duration-500
        ${!isPreview ? `cursor-pointer hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl ${theme.glow}` : ''}
      `}
    >
      {/* Background Image & Overlay */}
      <div className="absolute inset-0">
         <img src={bgImage} alt="" className="w-full h-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-30 grayscale group-hover:grayscale-0" />
         <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/80 to-transparent"></div>
      </div>

      <div className="relative z-10 p-6 flex flex-col h-full justify-between">
        <div className="flex justify-between items-start">
           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10 ${theme.bgIcon} ${theme.text} transition-transform group-hover:scale-110`}>
              {renderIcon(item.iconKey, "", 24)}
           </div>
           
           {!isPreview && (
             <div className="flex gap-2">
               <button 
                 onClick={(e) => { e.stopPropagation(); onQrClick(item); }}
                 className="p-2 rounded-full bg-white/5 hover:bg-white text-white/70 hover:text-black transition-all opacity-0 group-hover:opacity-100"
                 title="QR Code"
               >
                 <QrCode size={18} />
               </button>
             </div>
           )}
        </div>

        <div className="mt-4">
           <span className={`text-[10px] font-bold uppercase tracking-widest mb-1 block ${theme.text}`}>{item.title}</span>
           <h3 className="text-2xl font-bold text-white leading-tight mb-2 line-clamp-2">{item.subtitle}</h3>
           <p className="text-xs text-gray-400 line-clamp-2 group-hover:text-gray-300 transition-colors">{item.desc}</p>
        </div>
        
        {/* Indicador de clique sutil */}
        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
           <ChevronRight className="text-white/50" />
        </div>
      </div>
    </div>
  );
};

// 3. Admin Dashboard Widgets
const AdminDashboard = ({ sessionClicks, uptime, batteryLevel, isOnline, storageMode, accessLog, handleResetStats }) => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="text-orange-500" /> Monitoramento em Tempo Real
            </h2>
            <button onClick={handleResetStats} className="text-xs flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full transition-colors text-gray-400 hover:text-white border border-white/5">
                <Eraser size={14}/> Resetar Sessão
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Widget 1: Acessos */}
            <div className="bg-[#1e293b]/80 backdrop-blur border border-white/10 p-5 rounded-[1.5rem] relative overflow-hidden group hover:border-blue-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><BarChart3 size={60} /></div>
                <div className="flex justify-between items-start mb-2">
                   <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Users size={20} /></div>
                </div>
                <div className="mt-2">
                    <h3 className="text-3xl font-mono font-bold text-white">{sessionClicks}</h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mt-1">Interações</p>
                </div>
            </div>

            {/* Widget 2: Uptime */}
            <div className="bg-[#1e293b]/80 backdrop-blur border border-white/10 p-5 rounded-[1.5rem] relative overflow-hidden group hover:border-green-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Clock size={60} /></div>
                <div className="flex justify-between items-start mb-2">
                   <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><Zap size={20} /></div>
                </div>
                <div className="mt-2">
                    <h3 className="text-3xl font-mono font-bold text-white">{uptime}<span className="text-sm font-sans text-gray-500 ml-1">min</span></h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mt-1">Tempo Ativo</p>
                </div>
            </div>

            {/* Widget 3: Bateria */}
            <div className="bg-[#1e293b]/80 backdrop-blur border border-white/10 p-5 rounded-[1.5rem] relative overflow-hidden group hover:border-yellow-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Battery size={60} /></div>
                <div className="flex justify-between items-start mb-2">
                   <div className={`p-2 rounded-lg ${batteryLevel > 20 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}><Battery size={20} /></div>
                </div>
                <div className="mt-2">
                    <h3 className="text-3xl font-mono font-bold text-white">{batteryLevel !== null ? `${batteryLevel}%` : '--'}</h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mt-1">Bateria</p>
                </div>
            </div>

            {/* Widget 4: Rede */}
            <div className="bg-[#1e293b]/80 backdrop-blur border border-white/10 p-5 rounded-[1.5rem] relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Wifi size={60} /></div>
                <div className="flex justify-between items-start mb-2">
                   <div className={`p-2 rounded-lg ${isOnline ? 'bg-indigo-500/20 text-indigo-400' : 'bg-red-500/20 text-red-400'}`}><Wifi size={20} /></div>
                </div>
                <div className="mt-2">
                    <h3 className="text-xl font-bold text-white leading-8">{isOnline ? 'ONLINE' : 'OFFLINE'}</h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mt-1">{storageMode === 'cloud' ? 'Sincronizado' : 'Local Storage'}</p>
                </div>
            </div>
        </div>

        {/* Log Area */}
        <div className="bg-[#1e293b]/80 backdrop-blur border border-white/10 rounded-[1.5rem] p-6 h-[250px] flex flex-col">
            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Monitor size={16}/> Log de Atividades
            </h4>
            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                {accessLog.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-600 opacity-50">
                        <Activity size={32} className="mb-2"/>
                        <span className="text-xs">Aguardando interações...</span>
                    </div>
                ) : (
                    accessLog.map((log, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-3 rounded-xl bg-black/20 border border-white/5 text-sm hover:bg-white/5 transition-colors">
                            <span className="font-mono text-orange-400 text-xs bg-orange-500/10 px-2 py-1 rounded">{log.time}</span>
                            <span className="text-gray-300 font-medium">{log.action}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    </div>
);

// 4. Modal Iframe (Com Fallback Seguro)
const IframeModal = ({ activeCampaign, onClose }) => {
    if (!activeCampaign) return null;

    return (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#0f172a] animate-in slide-in-from-bottom-10 duration-300">
            {/* Header Flutuante de Controle */}
            <div className="h-16 bg-[#1e293b] border-b border-white/10 flex items-center justify-between px-6 shadow-xl z-50 shrink-0">
                <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${activeCampaign.color === 'orange' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {renderIcon(activeCampaign.iconKey, "", 20)}
                    </div>
                    <div className="flex flex-col">
                        <h3 className="font-bold text-white text-sm leading-none">{activeCampaign.subtitle}</h3>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">{activeCampaign.title}</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                     {/* Botão Fallback - Caso não carregue */}
                     <a 
                        href={activeCampaign.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold border border-white/5 transition-all"
                    >
                        <ExternalLink size={14} /> Abrir no Navegador
                    </a>

                    <button 
                        onClick={onClose} 
                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-500/20 transition-all active:scale-95"
                    >
                        <X size={18} /> <span className="hidden sm:inline">FECHAR</span>
                    </button>
                </div>
            </div>

            {/* Área do Iframe */}
            <div className="flex-1 relative bg-white w-full h-full">
                <iframe 
                    src={processUrl(activeCampaign.url)} 
                    className="w-full h-full border-0 absolute inset-0"
                    title="Conteúdo Externo"
                    // Sandbox relaxado para permitir scripts de Forms/PowerBI, mas bloquear popups indesejados
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; camera; microphone"
                />
            </div>
        </div>
    );
};

// ==================================================================
// 🚀 COMPONENTE PRINCIPAL (APP)
// ==================================================================
export default function App() {
  // --- States ---
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true); 
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [qrCampaign, setQrCampaign] = useState(null);

  const [currentTime, setCurrentTime] = useState(new Date());
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState(''); 
  
  const [storageMode, setStorageMode] = useState('local'); 
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Admin & Security States
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminTab, setAdminTab] = useState('editor'); // 'editor' | 'dashboard'
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [secretCounter, setSecretCounter] = useState(0);
  
  // Edit Form State
  const [editingId, setEditingId] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newCamp, setNewCamp] = useState({ title: '', subtitle: '', desc: '', url: '', color: 'blue', iconKey: 'ShieldCheck', bgType: 'default', active: true, validUntil: '' });

  // Metrics
  const [sessionClicks, setSessionClicks] = useState(0);
  const [uptime, setUptime] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(null);
  const [accessLog, setAccessLog] = useState([]);

  const unsubscribeRef = useRef(null);

  // --- Efeitos ---

  // 1. Relógio & Reset Diário (3AM)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      if (now.getHours() === 3 && now.getMinutes() === 0 && now.getSeconds() < 5) window.location.reload();
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Bateria
  useEffect(() => {
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        setBatteryLevel(Math.round(battery.level * 100));
        battery.addEventListener('levelchange', () => setBatteryLevel(Math.round(battery.level * 100)));
      });
    }
  }, []);

  // 3. Uptime
  useEffect(() => {
    const timer = setInterval(() => setUptime(u => u + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  // 4. Online/Offline Listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline); 
    window.addEventListener('offline', handleOffline);
    return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, []);

  // 5. Firebase Sync Logic
  const tryConnect = async () => {
    if (!auth.currentUser) await signInAnonymously(auth).catch(() => {});
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    if (unsubscribeRef.current) unsubscribeRef.current();

    try {
      const q = collection(db, 'artifacts', appId, 'users', currentUser.uid, COLLECTION_NAME);
      unsubscribeRef.current = onSnapshot(q, (snapshot) => {
          const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          if (data.length > 0) {
             setCampaigns(data.sort((a, b) => (a.title || '').localeCompare(b.title || '')));
             localStorage.setItem('aura_campaigns', JSON.stringify(data));
          }
          setStorageMode('cloud');
          setLoading(false); 
        }, 
        (error) => { 
           console.log("Offline mode active");
           setStorageMode('local'); 
           loadLocal(); 
           setLoading(false); 
        }
      );
    } catch (e) { 
       setStorageMode('local'); 
       loadLocal(); 
       setLoading(false); 
    }
  };

  const loadLocal = () => {
      try { 
          const s = localStorage.getItem('aura_campaigns'); 
          if(s) setCampaigns(JSON.parse(s));
      } catch(e) {}
  };

  useEffect(() => {
    const init = async () => {
        onAuthStateChanged(auth, (u) => { setUser(u); if (u) tryConnect(); else loadLocal(); });
    };
    init();
  }, []);

  // --- Handlers ---

  const trackClick = (campaignName) => {
    setSessionClicks(p => p + 1);
    setAccessLog(p => [{ time: new Date().toLocaleTimeString(), action: `Abrir: ${campaignName}` }, ...p].slice(0, 20));
  };

  const handleSecretTrigger = () => {
    setSecretCounter(s => s + 1);
    if (secretCounter + 1 >= 5) {
        setShowPinModal(true);
        setSecretCounter(0);
    }
    setTimeout(() => setSecretCounter(0), 2000);
  };

  const handlePinSubmit = (e) => {
      e.preventDefault();
      // TODO: Em produção, buscar o PIN do Firestore ('artifacts/config/pin')
      if(pinInput === '2025') {
          setIsAdminMode(true);
          setShowPinModal(false);
          setPinInput('');
      } else {
          alert("PIN Inválido");
          setPinInput('');
      }
  };

  const handleSaveCampaign = async (e) => {
      e.preventDefault();
      const payload = { ...newCamp, url: newCamp.url.trim(), updatedAt: new Date().toISOString() };
      
      if (storageMode === 'cloud' && user) {
          const ref = collection(db, 'artifacts', appId, 'users', user.uid, COLLECTION_NAME);
          if (editingId) await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, COLLECTION_NAME, editingId), payload);
          else await addDoc(ref, { ...payload, createdAt: new Date().toISOString() });
      } else {
          // Fallback Local (apenas visual)
          const newList = editingId ? campaigns.map(c => c.id === editingId ? {...payload, id: editingId} : c) : [...campaigns, {...payload, id: Date.now().toString()}];
          setCampaigns(newList);
          localStorage.setItem('aura_campaigns', JSON.stringify(newList));
      }
      setSaveSuccess(true);
      setTimeout(() => { setSaveSuccess(false); resetForm(); }, 1500);
  };

  const handleDelete = async (id) => {
      if(!confirm("Tem certeza?")) return;
      if (storageMode === 'cloud' && user) {
          await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, COLLECTION_NAME, id));
      } else {
          const newList = campaigns.filter(c => c.id !== id);
          setCampaigns(newList);
          localStorage.setItem('aura_campaigns', JSON.stringify(newList));
      }
  };

  const resetForm = () => {
      setNewCamp({ title: '', subtitle: '', desc: '', url: '', color: 'blue', iconKey: 'ShieldCheck', bgType: 'default', active: true, validUntil: '' });
      setEditingId(null);
  };

  // --- Render Prep ---
  const greetingData = getGreeting(currentTime);
  const filteredCampaigns = campaigns.filter(c => 
    c.active !== false && 
    (c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.subtitle.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="h-screen bg-[#0f172a] text-white font-sans overflow-hidden flex flex-col selection:bg-orange-500 selection:text-white">
      
      {/* Background Decorativo Global */}
      <div className="fixed inset-0 pointer-events-none opacity-40 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      {/* 1. Header (Topo) */}
      <header className="h-20 shrink-0 flex items-center justify-between px-8 bg-[#0f172a]/90 backdrop-blur-md border-b border-white/5 z-20">
        <div onClick={handleSecretTrigger} className="flex items-center gap-4 cursor-pointer select-none group">
           <img src="https://cdn-sites-assets.mziq.com/wp-content/uploads/sites/1301/2023/12/logo.png" alt="Aura" className="h-8 w-auto object-contain brightness-0 invert opacity-90 group-hover:opacity-100 transition-opacity" />
           <div className="h-6 w-px bg-white/10 mx-2 hidden sm:block"></div>
           <div className="flex flex-col">
              <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] leading-none mb-1">Unidade</span>
              <span className="text-sm font-bold tracking-widest text-white leading-none">ALMAS</span>
           </div>
        </div>

        <div className="flex items-center gap-6">
            {isAdminMode ? (
                <div className="flex items-center bg-[#1e293b] rounded-full p-1 border border-white/10">
                    <button onClick={() => setAdminTab('editor')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${adminTab === 'editor' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}>EDITOR</button>
                    <button onClick={() => setAdminTab('dashboard')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${adminTab === 'dashboard' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}>DASHBOARD</button>
                    <button onClick={() => setIsAdminMode(false)} className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors"><LogOut size={14}/></button>
                </div>
            ) : (
                <div className="text-right">
                    <div className="text-3xl font-mono font-bold text-white leading-none">{currentTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    <div className="text-[10px] uppercase tracking-widest text-gray-400 mt-1">{currentTime.toLocaleDateString([], {weekday: 'long', day:'numeric', month:'long'})}</div>
                </div>
            )}
        </div>
      </header>

      {/* 2. Main Content */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto p-6 md:p-10 relative z-10 overflow-hidden">
        {isAdminMode ? (
            // --- MODO ADMIN ---
            <div className="h-full overflow-y-auto custom-scrollbar pb-20">
                <div className="max-w-7xl mx-auto space-y-8">
                    {adminTab === 'dashboard' ? (
                        <AdminDashboard 
                            sessionClicks={sessionClicks} 
                            uptime={uptime} 
                            batteryLevel={batteryLevel} 
                            isOnline={isOnline} 
                            storageMode={storageMode}
                            accessLog={accessLog}
                            handleResetStats={() => { setSessionClicks(0); setAccessLog([]); }}
                        />
                    ) : (
                        <div className="animate-in fade-in">
                             <div className="bg-[#1e293b]/90 border border-white/10 rounded-[2rem] p-8 shadow-2xl">
                                <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/5">
                                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                        {editingId ? <Edit className="text-orange-500"/> : <Plus className="text-orange-500"/>}
                                        {editingId ? 'Editar Campanha' : 'Nova Campanha'}
                                    </h2>
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                    {/* Formulário */}
                                    <form onSubmit={handleSaveCampaign} className="space-y-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Título & Subtítulo</label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <input required value={newCamp.title} onChange={e=>setNewCamp({...newCamp, title: e.target.value})} placeholder="Ex: RH" className="bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none transition-colors" />
                                                <input required value={newCamp.subtitle} onChange={e=>setNewCamp({...newCamp, subtitle: e.target.value})} placeholder="Ex: Portal do Colaborador" className="bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-orange-500 outline-none transition-colors" />
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">URL de Destino</label>
                                            <div className="relative">
                                                <input required value={newCamp.url} onChange={e=>setNewCamp({...newCamp, url: e.target.value})} placeholder="https://..." className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-3 pl-10 text-white focus:border-orange-500 outline-none transition-colors font-mono text-sm" />
                                                <ExternalLink className="absolute left-3 top-3.5 text-gray-500" size={16}/>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Estilo</label>
                                            <div className="grid grid-cols-3 gap-3">
                                                <select value={newCamp.color} onChange={e => setNewCamp({...newCamp, color: e.target.value})} className="bg-[#0f172a] border border-white/10 rounded-xl p-3 text-gray-300 outline-none"><option value="blue">Azul</option><option value="orange">Laranja</option><option value="green">Verde</option><option value="rose">Rosa</option><option value="indigo">Roxo</option><option value="yellow">Amarelo</option></select>
                                                <select value={newCamp.iconKey} onChange={e => setNewCamp({...newCamp, iconKey: e.target.value})} className="bg-[#0f172a] border border-white/10 rounded-xl p-3 text-gray-300 outline-none"><option value="ShieldCheck">Segurança</option><option value="MessageSquare">Chat</option><option value="HeartPulse">Saúde</option><option value="Calendar">Calendário</option><option value="Users">Equipe</option><option value="Vote">Votação</option></select>
                                                <select value={newCamp.bgType} onChange={e => setNewCamp({...newCamp, bgType: e.target.value})} className="bg-[#0f172a] border border-white/10 rounded-xl p-3 text-gray-300 outline-none"><option value="default">Padrão</option><option value="safety">Segurança</option><option value="culture">Cultura</option><option value="ticket">Benefícios</option><option value="health">Saúde</option></select>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-4">
                                            {editingId && <button type="button" onClick={resetForm} className="px-6 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-bold transition-colors">CANCELAR</button>}
                                            <button disabled={saveSuccess} type="submit" className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.02] ${saveSuccess ? 'bg-green-500 cursor-default' : 'bg-gradient-to-r from-orange-600 to-orange-500'}`}>
                                                {saveSuccess ? <><CheckCircle size={20}/> SALVO</> : <><Save size={20}/> SALVAR CAMPANHA</>}
                                            </button>
                                        </div>
                                    </form>

                                    {/* Preview & List */}
                                    <div className="space-y-6">
                                        <div className="bg-[#0f172a] p-6 rounded-3xl border border-white/5 flex items-center justify-center min-h-[200px]">
                                            <div className="w-full max-w-xs pointer-events-none">
                                                <CampaignCard item={newCamp} isPreview={true} />
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Ativas ({campaigns.length})</h3>
                                            <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-2 pr-2">
                                                {campaigns.map(c => (
                                                    <div key={c.id} className="flex items-center justify-between bg-[#0f172a] p-3 rounded-xl border border-white/5 hover:border-white/10 group">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`p-2 rounded-lg bg-${c.color}-500/10 text-${c.color}-400`}>{renderIcon(c.iconKey, "", 16)}</div>
                                                            <span className="font-medium text-sm text-gray-200">{c.title}</span>
                                                        </div>
                                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => {setNewCamp(c); setEditingId(c.id);}} className="p-2 hover:bg-blue-500/20 text-blue-400 rounded-lg"><Edit size={16}/></button>
                                                            <button onClick={() => handleDelete(c.id)} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg"><Trash2 size={16}/></button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                             </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            // --- MODO HOME (QUIOSQUE) ---
            <div className="h-full flex flex-col lg:flex-row gap-6 lg:gap-8 pb-10">
                
                {/* Coluna Esquerda: Hero Card */}
                <div className="w-full lg:w-[28%] flex-shrink-0 animate-in slide-in-from-left-6 duration-700">
                    <HeroCard 
                        greetingData={greetingData} 
                        searchTerm={searchTerm} 
                        setSearchTerm={setSearchTerm}
                        storageMode={storageMode}
                        isOnline={isOnline}
                    />
                </div>

                {/* Coluna Direita: Grid de Campanhas */}
                <div className="w-full lg:w-[72%] h-full overflow-y-auto custom-scrollbar pr-2">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-white/20 animate-pulse flex-col gap-4">
                            <Loader2 size={48} className="animate-spin" />
                            <span className="text-sm font-bold tracking-widest uppercase">Carregando Sistema...</span>
                        </div>
                    ) : filteredCampaigns.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 border-2 border-dashed border-white/10 rounded-[2.5rem]">
                            <Search size={48} className="mb-4 opacity-50"/>
                            <p className="text-lg">Nenhum item encontrado.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
                            {filteredCampaigns.map((item, idx) => (
                                <div key={item.id} className="animate-in fade-in slide-in-from-bottom-8" style={{animationDelay: `${idx * 50}ms`}}>
                                    <CampaignCard 
                                        item={item} 
                                        onClick={() => { setActiveCampaign(item); trackClick(item.title); }} 
                                        onQrClick={(i) => setQrCampaign(i)}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )}
      </main>

      {/* 3. Footer (Barra Inferior) */}
      <footer className="fixed bottom-0 left-0 right-0 h-12 bg-[#0f172a]/95 backdrop-blur border-t border-white/5 flex justify-between items-center px-8 z-30 text-[10px] uppercase font-bold tracking-widest text-gray-600">
         <span>Aura Minerals © 2025</span>
         <div className="flex items-center gap-4">
            <span>v2.2 Stable</span>
            {user && <span className="bg-white/5 px-2 py-0.5 rounded text-gray-500">UID: {user.uid.slice(0,4)}</span>}
         </div>
      </footer>

      {/* --- MODAIS --- */}

      {/* 1. PIN Security Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in">
          <div className="bg-[#1e293b] p-8 rounded-[2rem] border border-white/10 w-full max-w-sm text-center shadow-2xl">
            <Lock size={40} className="mx-auto mb-4 text-orange-500" />
            <h2 className="text-xl font-bold text-white mb-6">Acesso Administrativo</h2>
            <form onSubmit={handlePinSubmit}>
                <input 
                    type="password" 
                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-4 text-center text-2xl tracking-[0.5em] text-white mb-6 focus:border-orange-500 outline-none font-mono" 
                    maxLength={4} 
                    value={pinInput} 
                    onChange={(e) => setPinInput(e.target.value)} 
                    autoFocus 
                    placeholder="••••" 
                />
                <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white py-4 rounded-xl font-bold shadow-lg">ACESSAR</button>
            </form>
            <button onClick={() => setShowPinModal(false)} className="mt-4 text-xs text-gray-500 hover:text-white underline">Cancelar</button>
          </div>
        </div>
      )}

      {/* 2. QR Code Modal */}
      {qrCampaign && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in zoom-in-95">
           <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full text-center relative shadow-2xl">
               <button onClick={() => setQrCampaign(null)} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-black"><X size={20}/></button>
               <h3 className="text-slate-900 font-bold text-xl mb-1">Acesse pelo Celular</h3>
               <p className="text-slate-500 text-sm mb-6">Escaneie para abrir no seu dispositivo</p>
               <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 inline-block mb-4">
                   <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCampaign.url)}&bgcolor=f1f5f9`} alt="QR" className="w-48 h-48 mix-blend-multiply" />
               </div>
               <div className="flex items-center justify-center gap-2 text-orange-600 font-bold text-sm">
                   <renderIcon iconKey={qrCampaign.iconKey} size={16} />
                   <span>{qrCampaign.title}</span>
               </div>
           </div>
        </div>
      )}

      {/* 3. Browser Iframe Modal */}
      <IframeModal activeCampaign={activeCampaign} onClose={() => setActiveCampaign(null)} />

    </div>
  );
}