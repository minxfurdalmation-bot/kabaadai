import React, { useState } from 'react';
import { KabaadaiUser, EcosystemRole, UserRoleData } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { 
  User, 
  Phone, 
  MapPin, 
  Truck, 
  ClipboardCheck, 
  Award, 
  Mic, 
  MicOff, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  AlertCircle,
  Building,
  Scale,
  Crown,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Globe,
  Plus,
  ShoppingBag,
  Briefcase
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: (user: KabaadaiUser) => void;
  onCancel: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ 
  onComplete, 
  onCancel 
}) => {
  // Navigation states
  const [role, setRole] = useState<EcosystemRole | ''>('');
  const [pathStep, setPathStep] = useState<number>(1); // 1, 2, or 3
  
  // Base fields
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  
  // Picker specific fields (handled in path)
  
  // Aggregator specific fields
  const [centerName, setCenterName] = useState<string>('');
  const [dailyCapacity, setDailyCapacity] = useState<string>('');
  
  // Brand specific fields
  const [companyName, setCompanyName] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>('Beauty');

  // Mic state
  const [listeningField, setListeningField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Web Speech API handler
  const triggerSpeech = (field: string, setter: (val: string) => void) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg("Voice-to-text is not supported on this device. Keypad entry works normally.");
      return;
    }

    if (listeningField === field) {
      setListeningField(null);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN'; // Optimized for Indian English/Hindi transliterations
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListeningField(field);
        setErrorMsg('');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (field === 'phone' || field === 'pincode' || field === 'capacity') {
          // Keep only digits
          const digits = transcript.replace(/\D/g, '');
          setter(digits);
        } else {
          setter(transcript);
        }
      };

      recognition.onerror = (e: any) => {
        console.error("Speech recognition error", e);
        setListeningField(null);
        setErrorMsg("Could not process audio. Standard fallback applied.");
      };

      recognition.onend = () => {
        setListeningField(null);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setListeningField(null);
    }
  };

  const validateStep = (): boolean => {
    setErrorMsg('');
    
    // Validate current step based on the selected role
    if (role === 'Picker') {
      if (pathStep === 1) {
        if (!name.trim()) {
          setErrorMsg('Please enter or speak your name to proceed.');
          return false;
        }
      } else if (pathStep === 2) {
        if (phone.length !== 10 || isNaN(Number(phone))) {
          setErrorMsg('Please enter a valid 10-digit mobile number.');
          return false;
        }
        if (pincode.length !== 6 || isNaN(Number(pincode))) {
          setErrorMsg('Please enter a valid 6-digit area PIN code.');
          return false;
        }
      }
    } 
    
    else if (role === 'Aggregator') {
      if (pathStep === 1) {
        if (!name.trim()) {
          setErrorMsg('Name is required.');
          return false;
        }
        if (phone.length !== 10 || isNaN(Number(phone))) {
          setErrorMsg('Enter a 10-digit mobile number.');
          return false;
        }
        if (pincode.length !== 6 || isNaN(Number(pincode))) {
          setErrorMsg('Enter a 6-digit PIN code.');
          return false;
        }
      } else if (pathStep === 2) {
        if (!centerName.trim()) {
          setErrorMsg('Please enter your collection center name.');
          return false;
        }
        const capNum = Number(dailyCapacity);
        if (!dailyCapacity || isNaN(capNum) || capNum <= 0) {
          setErrorMsg('Please enter a valid daily processing capacity in KG.');
          return false;
        }
      }
    } 
    
    else if (role === 'Brand') {
      if (pathStep === 1) {
        if (!name.trim()) {
          setErrorMsg('Contact name is required.');
          return false;
        }
        if (phone.length !== 10 || isNaN(Number(phone))) {
          setErrorMsg('Enter a valid 10-digit mobile number.');
          return false;
        }
        if (pincode.length !== 6 || isNaN(Number(pincode))) {
          setErrorMsg('Enter a valid 6-digit corporate PIN code.');
          return false;
        }
      } else if (pathStep === 2) {
        if (!companyName.trim()) {
          setErrorMsg('Please enter your corporate brand entity name.');
          return false;
        }
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (pathStep < 3) {
      setPathStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (pathStep > 1) {
      setPathStep(prev => prev - 1);
    } else {
      // Return to role selection screen
      setRole('');
      setPathStep(1);
    }
  };

  const handleFinish = () => {
    const roleData: UserRoleData = {};
    if (role === 'Aggregator') {
      roleData.centerName = centerName;
      roleData.dailyCapacity = Number(dailyCapacity);
    } else if (role === 'Brand') {
      roleData.companyName = companyName;
      roleData.productCategory = productCategory;
    }

    const newUser: KabaadaiUser = {
      id: 'user-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      name: name.trim(),
      phone,
      pincode,
      role: role as EcosystemRole,
      roleData,
      createdAt: new Date().toISOString()
    };

    onComplete(newUser);
  };

  // Decide visual accents based on selected role
  const getRoleStyling = () => {
    switch (role) {
      case 'Picker':
        return {
          themeColor: 'rust',
          bgColor: 'bg-rust-950/20',
          borderColor: 'border-rust-500/30',
          ringColor: 'focus:border-rust-500',
          accentBtn: 'bg-rust-500 hover:bg-rust-400 text-white',
          accentText: 'text-rust-500',
          accentBadge: 'bg-rust-950 border border-rust-500/20 text-rust-400',
          watermark: <Truck className="absolute -bottom-10 -right-10 w-64 h-64 text-rust-500/5 rotate-12 pointer-events-none select-none transition-all duration-700" />
        };
      case 'Aggregator':
        return {
          themeColor: 'emerald',
          bgColor: 'bg-emerald-950/20',
          borderColor: 'border-emerald-500/30',
          ringColor: 'focus:border-emerald-500',
          accentBtn: 'bg-emerald-600 hover:bg-emerald-500 text-white',
          accentText: 'text-emerald-500',
          accentBadge: 'bg-emerald-950 border border-emerald-500/20 text-emerald-400',
          watermark: <Building className="absolute -bottom-10 -right-10 w-64 h-64 text-emerald-500/5 -rotate-12 pointer-events-none select-none transition-all duration-700" />
        };
      case 'Brand':
        return {
          themeColor: 'amber',
          bgColor: 'bg-amber-950/20',
          borderColor: 'border-amber-500/30',
          ringColor: 'focus:border-amber-500',
          accentBtn: 'bg-amber-500 hover:bg-amber-400 text-charcoal-900 font-extrabold',
          accentText: 'text-amber-500',
          accentBadge: 'bg-amber-950 border border-amber-500/20 text-amber-400',
          watermark: <Crown className="absolute -bottom-10 -right-10 w-64 h-64 text-amber-500/5 rotate-45 pointer-events-none select-none transition-all duration-700" />
        };
      default:
        return {
          themeColor: 'rust',
          bgColor: 'bg-charcoal-800',
          borderColor: 'border-charcoal-700',
          ringColor: 'focus:border-rust-500',
          accentBtn: 'bg-rust-500 hover:bg-rust-400 text-white',
          accentText: 'text-rust-500',
          accentBadge: 'bg-charcoal-900 border border-charcoal-700 text-charcoal-400',
          watermark: null
        };
    }
  };

  const style = getRoleStyling();

  return (
    <div className={`w-full max-w-xl mx-auto bg-charcoal-800 border-2 ${role ? style.borderColor : 'border-charcoal-700'} rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[500px] transition-all duration-500`} id="onboarding-main-card">
      
      {/* Background Watermark matching current role */}
      {style.watermark}

      {/* --- SCREEN 0: ROLE FIRST TILES SELECTION --- */}
      {!role ? (
        <div className="flex flex-col justify-between h-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-1">
              <RivetedBinIcon className="w-14 h-14 glow" />
            </div>
            <h2 className="font-display font-black text-2xl md:text-3xl tracking-tight text-white uppercase">
              Enter the Ledger
            </h2>
            <p className="text-xs text-rust-500 font-mono tracking-wider uppercase font-bold">
              Choose your role to configure your system nodes
            </p>
          </div>

          {/* Large Logo-Styled Icon Tiles */}
          <div className="grid grid-cols-1 gap-4" id="role-selection-tiles">
            
            {/* PICKER TILE */}
            <button 
              type="button"
              onClick={() => {
                setRole('Picker');
                setPathStep(1);
                setErrorMsg('');
              }}
              className="group relative flex items-center justify-between p-5 bg-charcoal-900 hover:bg-charcoal-850 border-2 border-charcoal-700/80 hover:border-rust-500 rounded-2xl transition-all duration-300 text-left cursor-pointer overflow-hidden shadow-md"
            >
              {/* Left Side: Logo Brand Icon Visual Vibe */}
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center shrink-0">
                  {/* Surrounding ticks mimicking the logo's verification seal */}
                  <div className="absolute inset-0 w-12 h-12 border border-dashed border-rust-500/30 rounded-full animate-spin-slow" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f38b55] to-[#b13c0b] flex items-center justify-center text-white border border-[#ef743c] shadow-md z-10">
                    <Truck className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-white text-base uppercase tracking-wider group-hover:text-rust-400 transition-colors">
                    Picker
                  </h3>
                  <p className="text-xs text-charcoal-400 mt-0.5 leading-normal max-w-xs">
                    Shortest, voice-first logs. Collect waste, record kilos, and unlock instant scrap payouts.
                  </p>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-charcoal-500 group-hover:text-rust-400 group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* AGGREGATOR TILE */}
            <button 
              type="button"
              onClick={() => {
                setRole('Aggregator');
                setPathStep(1);
                setErrorMsg('');
              }}
              className="group relative flex items-center justify-between p-5 bg-charcoal-900 hover:bg-charcoal-850 border-2 border-charcoal-700/80 hover:border-[#10b981] rounded-2xl transition-all duration-300 text-left cursor-pointer overflow-hidden shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center shrink-0">
                  {/* Surrounding ticks */}
                  <div className="absolute inset-0 w-12 h-12 border border-dashed border-[#10b981]/30 rounded-full animate-spin-slow" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#34d399] to-[#047857] flex items-center justify-center text-white border border-[#10b981] shadow-md z-10">
                    <Building className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-white text-base uppercase tracking-wider group-hover:text-emerald-400 transition-colors">
                    Aggregator
                  </h3>
                  <p className="text-xs text-charcoal-400 mt-0.5 leading-normal max-w-xs">
                    EPR hub operator. Weigh field logs, verify transactions, and bundle verified recycler batches.
                  </p>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-charcoal-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* BRAND TILE */}
            <button 
              type="button"
              onClick={() => {
                setRole('Brand');
                setPathStep(1);
                setErrorMsg('');
              }}
              className="group relative flex items-center justify-between p-5 bg-charcoal-900 hover:bg-charcoal-850 border-2 border-charcoal-700/80 hover:border-amber-500 rounded-2xl transition-all duration-300 text-left cursor-pointer overflow-hidden shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center shrink-0">
                  {/* Surrounding ticks */}
                  <div className="absolute inset-0 w-12 h-12 border border-dashed border-amber-500/30 rounded-full animate-spin-slow" />
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center text-white border border-amber-500 shadow-md z-10">
                    <Award className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-white text-base uppercase tracking-wider group-hover:text-amber-400 transition-colors">
                    Brand
                  </h3>
                  <p className="text-xs text-charcoal-400 mt-0.5 leading-normal max-w-xs">
                    Compliance purchaser. Retire certified batches, secure your EPR targets, and download fine-proof certificates.
                  </p>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-charcoal-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all shrink-0" />
            </button>

          </div>

          {/* Bottom Cancel Button */}
          <div className="border-t border-charcoal-700/60 pt-4 flex items-center justify-between">
            <button 
              type="button"
              onClick={onCancel}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-charcoal-900 hover:bg-charcoal-750 border border-charcoal-700 rounded-xl text-xs font-semibold font-display uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Exit Onboarding
            </button>
            
            <div className="text-[10px] text-charcoal-500 font-mono uppercase font-bold">
              KABAADAI CORE SECURE LAYER
            </div>
          </div>
        </div>
      ) : (
        /* --- PATHWAY MODULE FOR COMMITTED ROLE --- */
        <div className="flex flex-col justify-between h-full flex-grow space-y-6">
          
          {/* Pathway Header block */}
          <div className="text-center relative">
            {/* Top Back/Exit context badge */}
            <div className="absolute top-0 right-0">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider ${style.accentBadge}`}>
                {role} Track
              </span>
            </div>

            <div className="flex justify-center mb-2">
              {role === 'Picker' && <Truck className="w-10 h-10 text-rust-500" />}
              {role === 'Aggregator' && <Building className="w-10 h-10 text-emerald-500" />}
              {role === 'Brand' && <Award className="w-10 h-10 text-amber-500" />}
            </div>

            <h2 className="font-display font-black text-xl md:text-2xl tracking-tight text-white uppercase">
              {role === 'Picker' && (
                pathStep === 1 ? "Speak or Type Your Name" :
                pathStep === 2 ? "Provide Phone & Area" :
                "Ready to Collect"
              )}
              {role === 'Aggregator' && (
                pathStep === 1 ? "Operator Contact" :
                pathStep === 2 ? "Center Specifications" :
                "Authorized Activation"
              )}
              {role === 'Brand' && (
                pathStep === 1 ? "Compliance Contact" :
                pathStep === 2 ? "Company Portfolio" :
                "EPR Gateway Loaded"
              )}
            </h2>
            <p className="text-xs text-charcoal-400 font-mono tracking-wider mt-0.5">
              Step {pathStep} of 3 — {
                pathStep === 1 ? "Authentication" :
                pathStep === 2 ? "Configuration" :
                "Ledger Rollout"
              }
            </p>
          </div>

          {/* Pathway Form Inputs Panel */}
          <div className="flex-grow flex flex-col justify-center my-2 relative z-10">
            
            {errorMsg && (
              <div className="mb-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ==================== PICKER PATH SCREENS ==================== */}
            {role === 'Picker' && (
              <div className="space-y-4">
                {/* Picker Step 1: Name (Voice First) */}
                {pathStep === 1 && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">Full Name</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="E.g., Sanjay Kumar" 
                        className={`flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-4 px-5 text-lg font-display focus:outline-none ${style.ringColor} placeholder-charcoal-600 transition-all font-semibold`}
                        autoFocus
                      />
                      <button 
                        type="button"
                        onClick={() => triggerSpeech('name', setName)}
                        className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                          listeningField === 'name' 
                            ? 'bg-rust-500 border-rust-500 text-white animate-pulse shadow-lg' 
                            : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                        }`}
                        title="Speak Name"
                      >
                        {listeningField === 'name' ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                      </button>
                    </div>
                    <p className="text-xs text-charcoal-400 font-mono leading-relaxed">
                      💡 <strong>Voice Assist:</strong> Tap the mic button and speak your full name. The app will auto-type it.
                    </p>
                  </div>
                )}

                {/* Picker Step 2: Phone & Pincode (Voice First + Keypad) */}
                {pathStep === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">10-Digit Mobile Number</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="9876543210" 
                          className={`flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-3.5 px-4 text-base font-mono tracking-wider focus:outline-none ${style.ringColor} placeholder-charcoal-600 transition-all`}
                        />
                        <button 
                          type="button"
                          onClick={() => triggerSpeech('phone', setPhone)}
                          className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                            listeningField === 'phone' 
                              ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                              : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                          }`}
                          title="Speak Phone"
                        >
                          {listeningField === 'phone' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">6-Digit PIN Code</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                          placeholder="400001" 
                          className={`flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-3.5 px-4 text-base font-mono tracking-wider focus:outline-none ${style.ringColor} placeholder-charcoal-600 transition-all`}
                        />
                        <button 
                          type="button"
                          onClick={() => triggerSpeech('pincode', setPincode)}
                          className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                            listeningField === 'pincode' 
                              ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                              : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                          }`}
                          title="Speak Pincode"
                        >
                          {listeningField === 'pincode' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Picker Step 3: Confirmation */}
                {pathStep === 3 && (
                  <div className="text-center space-y-4 py-3 bg-charcoal-900/40 border border-charcoal-700/60 p-5 rounded-2xl">
                    <div className="w-16 h-16 rounded-full bg-rust-950/50 border-2 border-rust-500 flex items-center justify-center mx-auto text-rust-500">
                      <ShieldCheck className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-white text-lg uppercase tracking-wide">Ready to Collect</h4>
                      <p className="text-xs text-charcoal-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        Welcome <strong>{name}</strong>! Your Picker terminal is secure. You can log collected waste, capture instant coordinates, and claim payouts.
                      </p>
                    </div>
                    <div className="bg-charcoal-900 p-3 rounded-xl border border-charcoal-750 text-left font-mono text-[10px] text-charcoal-400 space-y-1">
                      <div>ID: <span className="text-white uppercase font-bold">STATION_PICKER_LOCAL</span></div>
                      <div>PHONE: <span className="text-white font-bold">{phone}</span></div>
                      <div>PINCODE: <span className="text-white font-bold">{pincode}</span></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== AGGREGATOR PATH SCREENS ==================== */}
            {role === 'Aggregator' && (
              <div className="space-y-4">
                {/* Aggregator Step 1: Standard Name, Phone, Pincode */}
                {pathStep === 1 && (
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-emerald-500 uppercase tracking-widest font-mono">Full Name</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="E.g., Ramesh Patel" 
                        className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-semibold`}
                        autoFocus
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-emerald-500 uppercase tracking-widest font-mono">Mobile Number</label>
                        <input 
                          type="text" 
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="10 Digits" 
                          className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-mono`}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-emerald-500 uppercase tracking-widest font-mono">Hub PIN Code</label>
                        <input 
                          type="text" 
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                          placeholder="6 Digits" 
                          className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-mono`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Aggregator Step 2: Hub Configuration */}
                {pathStep === 2 && (
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-emerald-500 uppercase tracking-widest font-mono">Collection Center Name</label>
                      <input 
                        type="text" 
                        value={centerName}
                        onChange={(e) => setCenterName(e.target.value)}
                        placeholder="E.g., Patel Eco Recycling Hub" 
                        className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 focus:outline-none ${style.ringColor} font-semibold`}
                        autoFocus
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-emerald-500 uppercase tracking-widest font-mono">Estimated Daily Capacity (KG)</label>
                      <div className="relative">
                        <input 
                          type="number" 
                          value={dailyCapacity}
                          onChange={(e) => setDailyCapacity(e.target.value)}
                          placeholder="E.g., 2500" 
                          className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 focus:outline-none ${style.ringColor} font-mono`}
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                          <span className="text-charcoal-500 font-mono text-xs font-bold">KG</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-charcoal-400 font-mono">Expected weight processed and sorted every 24 hours.</p>
                    </div>
                  </div>
                )}

                {/* Aggregator Step 3: Confirmation */}
                {pathStep === 3 && (
                  <div className="text-center space-y-4 py-3 bg-charcoal-900/40 border border-charcoal-700/60 p-5 rounded-2xl">
                    <div className="w-16 h-16 rounded-full bg-emerald-950/50 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-500">
                      <Scale className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-white text-lg uppercase tracking-wide">Operator Hub Registered</h4>
                      <p className="text-xs text-charcoal-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        Patel compliance node for <strong>{centerName}</strong> is ready. Sort log payloads, run double-entry fraud audits, and issue recycle batches.
                      </p>
                    </div>
                    <div className="bg-charcoal-900 p-3 rounded-xl border border-charcoal-750 text-left font-mono text-[10px] text-charcoal-400 space-y-1">
                      <div>HUB ENTITY: <span className="text-emerald-400 font-bold uppercase">{centerName}</span></div>
                      <div>DAILY ALLOTMENT: <span className="text-emerald-400 font-bold">{dailyCapacity} KG / Day</span></div>
                      <div>PINCODE REGISTER: <span className="text-emerald-400 font-bold">{pincode}</span></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== BRAND PATH SCREENS ==================== */}
            {role === 'Brand' && (
              <div className="space-y-4">
                {/* Brand Step 1: Contact Details */}
                {pathStep === 1 && (
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-amber-500 uppercase tracking-widest font-mono">Authorized Representative Name</label>
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="E.g., Dr. Ananya Sen (ESG Lead)" 
                        className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-semibold`}
                        autoFocus
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-amber-500 uppercase tracking-widest font-mono">Direct Mobile Number</label>
                        <input 
                          type="text" 
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="Direct Line" 
                          className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-mono`}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-amber-500 uppercase tracking-widest font-mono">Headquarter PIN Code</label>
                        <input 
                          type="text" 
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                          placeholder="HQ Area" 
                          className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-mono`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Brand Step 2: Corporate details & Product category tiles */}
                {pathStep === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-amber-500 uppercase tracking-widest font-mono">Corporate Entity Name</label>
                      <input 
                        type="text" 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="E.g., PureBeauty Labs Private Limited" 
                        className={`w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-2.5 px-3.5 focus:outline-none ${style.ringColor} font-semibold`}
                        autoFocus
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-amber-500 uppercase tracking-widest font-mono">Primary Packaging Sector</label>
                      
                      {/* Product category icon tiles */}
                      <div className="grid grid-cols-2 gap-2" id="product-category-tiles">
                        {[
                          { id: 'Beauty', label: 'Beauty / Care', desc: 'Flexible custom polymers', icon: Sparkles },
                          { id: 'FMCG', label: 'FMCG / Food', desc: 'Rigid standard plastics', icon: ShoppingBag },
                          { id: 'E-commerce', label: 'E-Commerce', desc: 'LDPE bubble/flexible wraps', icon: Globe },
                          { id: 'Electronics', label: 'Electronics', desc: 'Heavy polycarbonate casing', icon: Briefcase },
                        ].map(item => {
                          const IconComp = item.icon;
                          const active = productCategory === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setProductCategory(item.id)}
                              className={`p-3 rounded-xl border-2 transition-all text-left flex flex-col justify-between cursor-pointer gap-1.5 min-h-[75px] ${
                                active 
                                  ? 'bg-amber-950/40 border-amber-500 text-white shadow-md' 
                                  : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-amber-500/50 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <IconComp className={`w-4.5 h-4.5 ${active ? 'text-amber-400' : 'text-charcoal-500'}`} />
                                <div className={`w-2 h-2 rounded-full ${active ? 'bg-amber-400' : 'bg-charcoal-750'}`} />
                              </div>
                              <div>
                                <span className="font-display font-black text-[10px] tracking-wider uppercase block">{item.label}</span>
                                <span className="text-[8px] text-charcoal-400 font-mono block leading-none">{item.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Brand Step 3: Confirmation */}
                {pathStep === 3 && (
                  <div className="text-center space-y-4 py-3 bg-charcoal-900/40 border border-charcoal-700/60 p-5 rounded-2xl">
                    <div className="w-16 h-16 rounded-full bg-amber-950/50 border-2 border-amber-500 flex items-center justify-center mx-auto text-amber-500">
                      <Lock className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-white text-lg uppercase tracking-wide">EPR Gateway Initialized</h4>
                      <p className="text-xs text-charcoal-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        Compliance officer gateway locked for <strong>{companyName}</strong>. Purchase verified recycling batches, generate legal certificates, and maintain regulatory liability offsets.
                      </p>
                    </div>
                    <div className="bg-charcoal-900 p-3 rounded-xl border border-charcoal-750 text-left font-mono text-[10px] text-charcoal-400 space-y-1">
                      <div>ENTITY: <span className="text-amber-400 font-bold uppercase">{companyName}</span></div>
                      <div>SECTOR: <span className="text-amber-400 font-bold uppercase">{productCategory}</span></div>
                      <div>REGULATOR OFFICER: <span className="text-amber-400 font-bold uppercase">{name}</span></div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer Controls matching track visual styles */}
          <div className="border-t border-charcoal-700/60 pt-4 mt-2 flex items-center justify-between">
            <button 
              type="button"
              onClick={handleBack}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-charcoal-900 hover:bg-charcoal-750 border border-charcoal-700 rounded-xl text-xs font-semibold font-display uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {/* Custom Sized Progress Dot Indicator based on selected role */}
            <div className="flex items-center gap-2">
              {[1, 2, 3].map(dot => {
                const isActive = dot === pathStep;
                const isPassed = dot < pathStep;
                
                // Color mapping for active dot state
                let activeDotClass = 'bg-rust-500 w-5';
                let passedDotClass = 'bg-rust-950';
                if (role === 'Aggregator') {
                  activeDotClass = 'bg-emerald-500 w-5';
                  passedDotClass = 'bg-emerald-950';
                } else if (role === 'Brand') {
                  activeDotClass = 'bg-amber-500 w-5';
                  passedDotClass = 'bg-amber-950';
                }

                return (
                  <div 
                    key={dot}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive 
                        ? activeDotClass 
                        : isPassed 
                          ? passedDotClass 
                          : 'bg-charcoal-700 w-2'
                    }`}
                  />
                );
              })}
            </div>

            {pathStep < 3 ? (
              <button 
                type="button"
                onClick={handleNext}
                className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold font-display uppercase tracking-wider transition-all cursor-pointer ${style.accentBtn}`}
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleNext}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all shadow-lg cursor-pointer ${style.accentBtn} ${
                  role === 'Picker' ? 'shadow-rust-950/50 animate-pulse font-extrabold text-xs tracking-widest' :
                  role === 'Aggregator' ? 'shadow-emerald-950/50 font-extrabold text-xs tracking-widest' :
                  'shadow-amber-950/50 text-xs tracking-widest'
                }`}
              >
                {role === 'Picker' && "START COLLECTING"}
                {role === 'Aggregator' && "START VERIFYING"}
                {role === 'Brand' && "START CERTIFYING"}
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
