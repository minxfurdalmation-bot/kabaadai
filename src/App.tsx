import React, { useState, useEffect } from 'react';
import { KabaadaiUser, KabaadaiCollection, EcosystemRole, KabaadaiBatch, KabaadaiCertificate, WasteType } from './types';
import { DEMO_USERS, INITIAL_COLLECTIONS } from './components/DemoData';
import { RivetedBinIcon } from './components/RivetedBinIcon';
import { OnboardingWizard } from './components/OnboardingWizard';
import { LogCollectionTab } from './components/LogCollectionTab';
import { VerifyAggregateTab } from './components/VerifyAggregateTab';
import { EPRCertificatesTab } from './components/EPRCertificatesTab';
import { KabadaiAITab } from './components/KabadaiAITab';
import { KabaadaiDashboard } from './components/KabaadaiDashboard';
import { 
  Home, 
  Truck, 
  ClipboardCheck, 
  Award, 
  Cpu, 
  LogOut, 
  Users, 
  Calendar, 
  Package, 
  Activity,
  Info,
  ChevronRight,
  Database,
  ArrowRight
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<KabaadaiUser | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'home' | 'collection' | 'verify' | 'certificates' | 'ai'>('home');
  const [collections, setCollections] = useState<KabaadaiCollection[]>([]);
  const [batches, setBatches] = useState<KabaadaiBatch[]>([]);
  const [certificates, setCertificates] = useState<KabaadaiCertificate[]>([]);

  // Load session & database on mount
  useEffect(() => {
    // 1. Load users list from localStorage. If empty, seed with DEMO_USERS
    const storedUsersRaw = localStorage.getItem('kabaadai_users') || localStorage.getItem('kabadai_users');
    let currentUsersList = DEMO_USERS;
    if (storedUsersRaw) {
      currentUsersList = JSON.parse(storedUsersRaw);
    } else {
      localStorage.setItem('kabaadai_users', JSON.stringify(DEMO_USERS));
      localStorage.setItem('kabadai_users', JSON.stringify(DEMO_USERS));
    }

    // 2. Load collections from localStorage. If empty, seed with INITIAL_COLLECTIONS
    const storedColsRaw = localStorage.getItem('kabaadai_collections');
    if (storedColsRaw) {
      setCollections(JSON.parse(storedColsRaw));
    } else {
      localStorage.setItem('kabaadai_collections', JSON.stringify(INITIAL_COLLECTIONS));
      setCollections(INITIAL_COLLECTIONS);
    }

    // 3. Load batches from localStorage
    const storedBatchesRaw = localStorage.getItem('kabaadai_batches');
    if (storedBatchesRaw) {
      setBatches(JSON.parse(storedBatchesRaw));
    } else {
      setBatches([]);
    }

    // 4. Load certificates from localStorage
    const storedCertsRaw = localStorage.getItem('kabaadai_certificates');
    if (storedCertsRaw) {
      setCertificates(JSON.parse(storedCertsRaw));
    } else {
      setCertificates([]);
    }

    // 5. Check active session
    const storedSessionRaw = localStorage.getItem('kabaadai_session') || localStorage.getItem('kabadai_session');
    if (storedSessionRaw) {
      try {
        const session = JSON.parse(storedSessionRaw);
        const userMatch = currentUsersList.find(u => u.id === session.userId);
        if (userMatch) {
          setCurrentUser(userMatch);
        }
      } catch (err) {
        console.error("Session restoration error", err);
      }
    }
  }, []);

  // Sync collections to localStorage when modified
  const updateCollectionsStateAndStorage = (newCols: KabaadaiCollection[]) => {
    setCollections(newCols);
    localStorage.setItem('kabaadai_collections', JSON.stringify(newCols));
  };

  const updateBatchesStateAndStorage = (newBatches: KabaadaiBatch[]) => {
    setBatches(newBatches);
    localStorage.setItem('kabaadai_batches', JSON.stringify(newBatches));
  };

  const updateCertificatesStateAndStorage = (newCerts: KabaadaiCertificate[]) => {
    setCertificates(newCerts);
    localStorage.setItem('kabaadai_certificates', JSON.stringify(newCerts));
  };

  const handleOnboardingComplete = (newUser: KabaadaiUser) => {
    // Save to users list
    const storedUsersRaw = localStorage.getItem('kabaadai_users') || localStorage.getItem('kabadai_users');
    const list: KabaadaiUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [...DEMO_USERS];
    
    // Check duplicate phone
    const existsIndex = list.findIndex(u => u.phone === newUser.phone);
    if (existsIndex >= 0) {
      list[existsIndex] = newUser;
    } else {
      list.push(newUser);
    }
    localStorage.setItem('kabaadai_users', JSON.stringify(list));
    localStorage.setItem('kabadai_users', JSON.stringify(list));

    // Save active session
    localStorage.setItem('kabaadai_session', JSON.stringify({ userId: newUser.id, role: newUser.role }));
    localStorage.setItem('kabadai_session', JSON.stringify({ userId: newUser.id, role: newUser.role }));
    
    setCurrentUser(newUser);
    setIsRegistering(false);
    setActiveTab('home');
  };

  const handleQuickLogin = (user: KabaadaiUser) => {
    localStorage.setItem('kabaadai_session', JSON.stringify({ userId: user.id, role: user.role }));
    localStorage.setItem('kabadai_session', JSON.stringify({ userId: user.id, role: user.role }));
    setCurrentUser(user);
    setIsRegistering(false);
    setActiveTab('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('kabadai_session');
    localStorage.removeItem('kabaadai_session');
    setCurrentUser(null);
    setIsRegistering(false);
  };

  // Add Picker collection
  const handleAddCollection = (newCollection: KabaadaiCollection) => {
    const updated = [newCollection, ...collections];
    updateCollectionsStateAndStorage(updated);
  };

  // Aggregator verification / approve / flag / reject
  const handleUpdateCollectionStatus = (
    id: string, 
    status: 'verified' | 'flagged' | 'rejected', 
    aiNotes?: string, 
    paid?: boolean
  ) => {
    const updated = collections.map(col => {
      if (col.id === id) {
        return {
          ...col,
          status,
          ...(aiNotes !== undefined && { aiNotes }),
          ...(paid !== undefined && { paid })
        };
      }
      return col;
    });
    updateCollectionsStateAndStorage(updated);
  };

  // Compile selected verified logs into a brand-retireable EPR batch (written to kabaadai_batches)
  const handleCreateBatch = (
    aggregatorId: string, 
    collectionIds: string[], 
    wasteType: WasteType, 
    totalWeightKg: number
  ) => {
    const nextBatchId = 'BATCH-' + Math.floor(Math.random() * 90000 + 10000);
    const newBatch: KabaadaiBatch = {
      id: nextBatchId,
      aggregatorId,
      collectionIds,
      wasteType,
      totalWeightKg,
      createdAt: new Date().toISOString(),
      status: 'open'
    };

    // 1. Tag collections with the new batchId
    const updatedCollections = collections.map(col => {
      if (collectionIds.includes(col.id)) {
        return {
          ...col,
          batchId: nextBatchId
        };
      }
      return col;
    });
    updateCollectionsStateAndStorage(updatedCollections);

    // 2. Append new batch record
    const updatedBatches = [newBatch, ...batches];
    updateBatchesStateAndStorage(updatedBatches);
  };

  // Issue a new digital EPR certificate for a Brand
  const handleIssueCertificate = (
    brandId: string, 
    batchIds: string[], 
    wasteType: WasteType, 
    totalWeightKg: number
  ) => {
    const nextCertId = 'CERT-' + Math.floor(Math.random() * 90000 + 10000);
    const certCode = 'CPCB-' + wasteType.substring(0, 3).toUpperCase() + '-' + Math.floor(Math.random() * 900000 + 100000);
    
    const newCert: KabaadaiCertificate = {
      id: nextCertId,
      brandId,
      batchIds,
      wasteType,
      tonnageCredited: totalWeightKg / 1000, // weight in tonnes
      costToBrand: totalWeightKg * 6, // Weight Kg * 6
      issuedAt: new Date().toISOString(),
      certificateCode: certCode,
      filed: false
    };

    // 1. Update the selected batches to status: 'closed'
    const updatedBatches = batches.map(b => {
      if (batchIds.includes(b.id)) {
        return {
          ...b,
          status: 'closed' as const
        };
      }
      return b;
    });
    updateBatchesStateAndStorage(updatedBatches);

    // 2. Append the new certificate record
    const updatedCerts = [newCert, ...certificates];
    updateCertificatesStateAndStorage(updatedCerts);
  };

  // File certificate with CPCB (sets filed: true)
  const handleFileCertificate = (certId: string) => {
    const updatedCerts = certificates.map(c => {
      if (c.id === certId) {
        return {
          ...c,
          filed: true
        };
      }
      return c;
    });
    updateCertificatesStateAndStorage(updatedCerts);
  };

  // Quick switch role utility (strictly for ease of auditing/testing in development)
  const handleQuickSwitchRole = (targetRole: EcosystemRole) => {
    if (!currentUser) return;
    
    // Find matching demo user or create/mock update for current user
    const storedUsersRaw = localStorage.getItem('kabadai_users');
    const list: KabaadaiUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [...DEMO_USERS];
    
    const matched = list.find(u => u.role === targetRole);
    if (matched) {
      handleQuickLogin(matched);
    } else {
      // Mock update active role fields for the current user
      const updatedUser: KabaadaiUser = {
        ...currentUser,
        role: targetRole,
        roleData: targetRole === 'Aggregator' 
          ? { centerName: 'Mumbai Eco-Sustain Hub', dailyCapacity: 2000 }
          : targetRole === 'Brand'
            ? { companyName: 'PureBeauty Global', productCategory: 'Beauty' }
            : {}
      };
      // Save
      const updatedList = list.map(u => u.id === currentUser.id ? updatedUser : u);
      localStorage.setItem('kabadai_users', JSON.stringify(updatedList));
      handleQuickLogin(updatedUser);
    }
  };

  // Stats calculation for global rendering
  const totalVerifiedKg = collections
    .filter(c => c.status === 'verified')
    .reduce((acc, curr) => acc + curr.weightKg, 0);

  const totalRegisteredKgs = collections.reduce((acc, curr) => acc + curr.weightKg, 0);
  const pendingPayoutCount = collections.filter(c => !c.paid).length;

  return (
    <div className="bg-charcoal-900 text-charcoal-100 min-h-screen flex flex-col font-sans selection:bg-rust-500 selection:text-white">
      
      {/* 1. LANDING PAGE & QUICK DEMO LOGIN PANEL */}
      {!currentUser && !isRegistering && (
        <div className="flex-grow flex flex-col justify-between min-h-screen">
          
          {/* Header */}
          <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-charcoal-700/60">
            <div className="flex items-center space-x-3">
              <RivetedBinIcon className="w-10 h-10" />
              <span className="font-display font-black text-2xl tracking-wider text-white">KABAADAI</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-rust-500 animate-pulse" />
              <span className="text-[10px] font-mono text-rust-400 font-bold uppercase tracking-widest">Active cycle: 2026 ERP</span>
            </div>
          </header>

          {/* Hero Main Content */}
          <main className="w-full max-w-7xl mx-auto px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center flex-grow">
            
            {/* Left Hero Text block */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-mono font-bold rounded-full uppercase tracking-wider">
                AUTOMATED RECYCLING COMPLIANCE
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-black text-white leading-tight uppercase tracking-tight">
                Making every kilo <br className="hidden sm:inline" />
                of recycled plastic <br className="hidden sm:inline" />
                <span className="text-rust-500">unfakeable.</span>
              </h1>
              <p className="text-sm md:text-base text-charcoal-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                KABAADAI bridges the trust gap between waste pickers, local scrap aggregators, and green compliance brands using real-time GPS logging, speech notes, and instant automated verification checks.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => setIsRegistering(true)}
                  className="bg-rust-500 hover:bg-rust-400 text-white font-extrabold font-display uppercase tracking-widest py-4 px-8 rounded-2xl transition-all shadow-lg hover:shadow-rust-500/10 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  Enter Compliance App
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Right Quick Login / Sandbox block */}
            <div className="lg:col-span-6 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
              <div className="absolute -top-3 left-6">
                <span className="px-3 py-1 bg-rust-500 text-white border-2 border-charcoal-800 font-mono text-[9px] font-bold rounded-full uppercase">
                  Auditor Testing Node
                </span>
              </div>
              
              <div>
                <h3 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">Sandbox Quick Logins</h3>
                <p className="text-xs text-charcoal-400 mt-1">
                  Tap any demo role below to instantly log in as a Picker, Aggregator, or Brand and explore role-restricted dashboards.
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                {DEMO_USERS.map(user => {
                  return (
                    <button
                      key={user.id}
                      onClick={() => handleQuickLogin(user)}
                      className="w-full bg-charcoal-900 border-2 border-charcoal-700 hover:border-rust-500 text-left p-4 rounded-2xl transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="p-2.5 bg-charcoal-800 rounded-xl border border-charcoal-700 group-hover:border-rust-500/30 group-hover:text-rust-500 text-charcoal-300">
                          {user.role === 'Picker' && <Truck className="w-6 h-6 text-rust-500" />}
                          {user.role === 'Aggregator' && <ClipboardCheck className="w-6 h-6 text-rust-500" />}
                          {user.role === 'Brand' && <Award className="w-6 h-6 text-rust-500" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-white uppercase text-sm">{user.name}</span>
                            <span className="text-[9px] font-mono bg-rust-950 text-rust-500 border border-rust-500/20 px-1.5 py-0.2 rounded font-bold uppercase">{user.role}</span>
                          </div>
                          <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                            {user.role === 'Picker' && `Mobile: ${user.phone} • Area PIN: ${user.pincode}`}
                            {user.role === 'Aggregator' && `Center: ${user.roleData.centerName} • PIN: ${user.pincode}`}
                            {user.role === 'Brand' && `Company: ${user.roleData.companyName} • Area PIN: ${user.pincode}`}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-charcoal-500 group-hover:text-rust-500 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="bg-charcoal-900 border border-charcoal-700 p-4 rounded-xl text-center">
                <p className="text-[10px] text-charcoal-400 leading-normal font-sans">
                  * All simulated collection transactions are cached locally inside your browser's persistent sandbox storage.
                </p>
              </div>

            </div>

          </main>

          {/* Footer */}
          <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-charcoal-700/60 text-center text-[10px] text-charcoal-500 font-mono uppercase font-semibold">
            <span>© 2026 KABAADAI SYSTEM CONSOLE • ALL RIGHTS RESERVED</span>
          </footer>

        </div>
      )}

      {/* 2. ONBOARDING REGISTRATION FLOW */}
      {isRegistering && (
        <div className="flex-grow flex items-center justify-center py-12 px-4">
          <OnboardingWizard 
            onComplete={handleOnboardingComplete} 
            onCancel={() => setIsRegistering(false)} 
          />
        </div>
      )}

      {/* 3. MAIN PORTAL INTERFACE */}
      {currentUser && (
        <div className="flex-grow flex flex-col min-h-screen">
          
          {/* Main Top Header navbar */}
          <header className="w-full bg-charcoal-800 border-b-2 border-charcoal-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
              
              {/* Logo / Brand */}
              <div className="flex items-center space-x-3 shrink-0">
                <RivetedBinIcon className="w-9 h-9" />
                <span className="font-display font-black text-xl tracking-wider text-white">KABAADAI</span>
              </div>

              {/* Developer Sandbox Role Switcher (extremely easy auditing panel) */}
              <div className="hidden lg:flex items-center gap-2.5 bg-charcoal-900 border border-charcoal-700/80 p-1.5 rounded-xl text-xs">
                <span className="text-[9px] font-mono text-charcoal-400 font-bold uppercase px-2">Sandbox Role Quick-Switch:</span>
                <button
                  onClick={() => handleQuickSwitchRole('Picker')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all text-[10px] cursor-pointer ${
                    currentUser.role === 'Picker' 
                      ? 'bg-rust-500 text-white font-black' 
                      : 'text-charcoal-400 hover:text-white'
                  }`}
                >
                  Picker
                </button>
                <button
                  onClick={() => handleQuickSwitchRole('Aggregator')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all text-[10px] cursor-pointer ${
                    currentUser.role === 'Aggregator' 
                      ? 'bg-rust-500 text-white font-black' 
                      : 'text-charcoal-400 hover:text-white'
                  }`}
                >
                  Aggregator
                </button>
                <button
                  onClick={() => handleQuickSwitchRole('Brand')}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all text-[10px] cursor-pointer ${
                    currentUser.role === 'Brand' 
                      ? 'bg-rust-500 text-white font-black' 
                      : 'text-charcoal-400 hover:text-white'
                  }`}
                >
                  Brand
                </button>
              </div>

              {/* Profile details & Logout */}
              <div className="flex items-center gap-3 text-right">
                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-white uppercase tracking-tight">{currentUser.name}</p>
                  <p className="text-[9px] text-rust-500 font-mono uppercase font-bold mt-0.5">
                    {currentUser.role === 'Picker' && `Picker PIN ${currentUser.pincode}`}
                    {currentUser.role === 'Aggregator' && `${currentUser.roleData.centerName}`}
                    {currentUser.role === 'Brand' && `${currentUser.roleData.companyName}`}
                  </p>
                </div>

                <div className="w-[1.5px] h-6 bg-charcoal-700 hidden sm:block" />

                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-charcoal-900 border border-charcoal-700 hover:border-rust-500 text-charcoal-400 hover:text-rust-500 rounded-xl transition-all cursor-pointer shrink-0"
                  title="Logout Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>
          </header>

          {/* Quick role switcher for mobile viewport */}
          <div className="lg:hidden w-full bg-charcoal-900 border-b border-charcoal-700/60 py-2.5 px-4 flex items-center justify-between text-xs gap-2">
            <span className="text-[9px] font-mono text-charcoal-400 font-bold uppercase">Dev Switcher:</span>
            <div className="flex gap-1.5">
              {['Picker', 'Aggregator', 'Brand'].map(r => (
                <button
                  key={r}
                  onClick={() => handleQuickSwitchRole(r as EcosystemRole)}
                  className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider ${
                    currentUser.role === r 
                      ? 'bg-rust-500 text-white' 
                      : 'bg-charcoal-800 text-charcoal-400'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-grow flex flex-col justify-between">
            
            <div className="flex-grow space-y-8">
              
              {/* App Overview stats segment */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-charcoal-800 pb-5">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight flex items-center gap-2 uppercase">
                    Ecosystem Ledger 
                    <span className="text-[10px] font-mono font-normal bg-rust-950 text-rust-500 border border-rust-500/30 px-2.5 py-1 rounded-full uppercase font-bold">
                      ACTIVE CYCLE
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-charcoal-400 mt-1">Track raw material collections, verify physical scale metrics, and retiring Extended Producer Responsibility (EPR) circular credits.</p>
                </div>
                
                <div className="flex items-center gap-2 text-xs font-mono text-rust-500 font-bold uppercase bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-2 shrink-0 w-max">
                  <Calendar className="w-4 h-4 text-rust-500 shrink-0" />
                  <span>2026 AUDITING PHASE</span>
                </div>
              </div>

              {/* APP TAB BAR BUTTONS */}
              <div className="bg-charcoal-800 border-2 border-charcoal-700 p-1.5 rounded-2xl flex flex-wrap gap-1.5">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs font-black font-display uppercase tracking-wider transition-all border cursor-pointer ${
                    activeTab === 'home'
                      ? 'bg-rust-500 border-rust-500 text-white shadow'
                      : 'border-transparent text-charcoal-400 hover:text-white hover:bg-charcoal-900/50'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  Home
                </button>
                <button
                  onClick={() => setActiveTab('collection')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs font-black font-display uppercase tracking-wider transition-all border cursor-pointer ${
                    activeTab === 'collection'
                      ? 'bg-rust-500 border-rust-500 text-white shadow'
                      : 'border-transparent text-charcoal-400 hover:text-white hover:bg-charcoal-900/50'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  Log Collection
                </button>
                <button
                  onClick={() => setActiveTab('verify')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs font-black font-display uppercase tracking-wider transition-all border cursor-pointer ${
                    activeTab === 'verify'
                      ? 'bg-rust-500 border-rust-500 text-white shadow'
                      : 'border-transparent text-charcoal-400 hover:text-white hover:bg-charcoal-900/50'
                  }`}
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Verify & Aggregate
                </button>
                <button
                  onClick={() => setActiveTab('certificates')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs font-black font-display uppercase tracking-wider transition-all border cursor-pointer ${
                    activeTab === 'certificates'
                      ? 'bg-rust-500 border-rust-500 text-white shadow'
                      : 'border-transparent text-charcoal-400 hover:text-white hover:bg-charcoal-900/50'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  EPR Certificates
                </button>
                <button
                  onClick={() => setActiveTab('ai')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs font-black font-display uppercase tracking-wider transition-all border cursor-pointer ${
                    activeTab === 'ai'
                      ? 'bg-rust-500 border-rust-500 text-white shadow'
                      : 'border-transparent text-charcoal-400 hover:text-white hover:bg-charcoal-900/50'
                  }`}
                >
                  <Cpu className="w-4 h-4" />
                  Kabadai AI
                </button>
              </div>

              {/* RENDER ACTIVE TAB */}
              <div className="w-full">
                {activeTab === 'home' && (
                  <div className="w-full space-y-10">
                    
                    {/* Home core greetings */}
                    <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono">
                          ACTIVE FEED
                        </span>
                      </div>
                      <div className="w-16 h-16 bg-charcoal-900 border border-charcoal-700 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rust-500 shadow-inner">
                        <Home className="w-8 h-8" />
                      </div>
                      
                      <h2 className="text-3xl font-display font-black text-white mb-3 uppercase tracking-wide">Industrial Workspace Initiated</h2>
                      <p className="text-charcoal-400 max-w-xl mx-auto mb-8 text-sm">
                        Welcome <strong>{currentUser.name}</strong> to the unified circular digital accounting Ledger. Access secure GPS telemetries, visual pile classification predictions, and double-entry weight compliance proofs.
                      </p>

                      {/* Customized informational block based on role */}
                      <div className="bg-charcoal-900 border border-charcoal-700 rounded-2xl p-6 max-w-2xl mx-auto inline-block text-left">
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <span className="flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rust-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-rust-500"></span>
                          </span>
                          <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono">NODE ROLE: {currentUser.role}</h4>
                        </div>
                        
                        {currentUser.role === 'Picker' && (
                          <>
                            <h3 className="text-lg font-display font-bold text-rust-500 mb-1">Log New Collections & Earn</h3>
                            <p className="text-xs text-charcoal-400 leading-relaxed font-sans">
                              Tap the <strong>Log Collection</strong> tab above to enter batch receipts. Remember, every verified kilo paid earns ₹4.00 base circular yield. Auto-coordinate logging handles routing parameters seamlessly.
                            </p>
                          </>
                        )}

                        {currentUser.role === 'Aggregator' && (
                          <>
                            <h3 className="text-lg font-display font-bold text-rust-500 mb-1">Review Raw Logs & Release EPR Batches</h3>
                            <p className="text-xs text-charcoal-400 leading-relaxed font-sans">
                              Move to <strong>Verify & Aggregate</strong> to review field receipts, check moisture/label contaminant grades, perform physical scaling checks, and compile retired bundles into compliance assets.
                            </p>
                          </>
                        )}

                        {currentUser.role === 'Brand' && (
                          <>
                            <h3 className="text-lg font-display font-bold text-rust-500 mb-1">Secure Circular EPR Compliance proofs</h3>
                            <p className="text-xs text-charcoal-400 leading-relaxed font-sans">
                              Visit <strong>EPR Certificates</strong> to retired verified material receipts, inspect polymer compositions, and compile authentic Extended Producer Responsibility proofs and official digital certificates.
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Global summary stats cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-4xl mx-auto">
                      
                      <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-5 text-center space-y-1">
                        <span className="text-[10px] text-charcoal-400 font-mono uppercase font-bold">Total Registered Waste</span>
                        <p className="text-2xl font-display font-black text-white">{totalRegisteredKgs} <span className="text-[10px] font-normal text-charcoal-400">KG</span></p>
                        <p className="text-[8px] text-charcoal-500">RAW FIELD SUBMISSIONS</p>
                      </div>

                      <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-5 text-center space-y-1">
                        <span className="text-[10px] text-charcoal-400 font-mono uppercase font-bold">EPR Verified Credits</span>
                        <p className="text-2xl font-display font-black text-emerald-500">{totalVerifiedKg} <span className="text-[10px] font-normal text-charcoal-400">KG</span></p>
                        <p className="text-[8px] text-emerald-600">AUDIT READY COMPLETED</p>
                      </div>

                      <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-5 text-center space-y-1">
                        <span className="text-[10px] text-charcoal-400 font-mono uppercase font-bold">Hold / Pending scale</span>
                        <p className="text-2xl font-display font-black text-amber-500">{collections.filter(c => c.status === 'pending').length} <span className="text-[10px] font-normal text-charcoal-400">LOGS</span></p>
                        <p className="text-[8px] text-amber-600">AWAITING REVIEW</p>
                      </div>

                      <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-5 text-center space-y-1">
                        <span className="text-[10px] text-charcoal-400 font-mono uppercase font-bold">Payouts Queue</span>
                        <p className="text-2xl font-display font-black text-white">{pendingPayoutCount} <span className="text-[10px] font-normal text-charcoal-400">LOGS</span></p>
                        <p className="text-[8px] text-charcoal-500">PENDING CENTER SCALES</p>
                      </div>

                    </div>

                    {/* Interactive Brand Copilot, Fraud Flags, and Hotspots Panel */}
                    <div className="max-w-4xl mx-auto pt-6">
                      <KabaadaiDashboard 
                        currentUser={currentUser}
                        collections={collections}
                        batches={batches}
                        certificates={certificates}
                      />
                    </div>

                  </div>
                )}

                {activeTab === 'collection' && (
                  <LogCollectionTab 
                    currentUser={currentUser} 
                    collections={collections}
                    onAddCollection={handleAddCollection}
                  />
                )}

                {activeTab === 'verify' && (
                  <VerifyAggregateTab 
                    currentUser={currentUser} 
                    collections={collections}
                    batches={batches}
                    onUpdateCollectionStatus={handleUpdateCollectionStatus}
                    onCompileBatch={handleCreateBatch}
                  />
                )}

                {activeTab === 'certificates' && (
                  <EPRCertificatesTab 
                    currentUser={currentUser} 
                    collections={collections}
                    batches={batches}
                    onIssueCertificate={handleIssueCertificate}
                    certificates={certificates}
                    onFileCertificate={handleFileCertificate}
                  />
                )}

                {activeTab === 'ai' && (
                  <KabadaiAITab />
                )}
              </div>

            </div>

            {/* Bottom metadata */}
            <div className="mt-12 border-t border-charcoal-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-charcoal-500 uppercase font-semibold gap-3">
              <span>LEDGER SYSTEM INTEGRITY SECURED</span>
              <span>ENVIRONMENT CONTAINER PORT 3000 • NODE ID: 86bda774</span>
            </div>

          </main>

        </div>
      )}

    </div>
  );
}
