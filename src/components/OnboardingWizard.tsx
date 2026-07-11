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
  AlertCircle 
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: (user: KabaadaiUser) => void;
  onCancel: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ 
  onComplete, 
  onCancel 
}) => {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [role, setRole] = useState<EcosystemRole | ''>('');
  
  // Role specific states
  const [centerName, setCenterName] = useState<string>('');
  const [dailyCapacity, setDailyCapacity] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>('Plastic Recyclables');

  // Mic state
  const [listeningField, setListeningField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const triggerSpeech = (field: string, setter: (val: string) => void) => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg("Voice recognition not supported. Standard keyboard fallback applied.");
      return;
    }

    if (listeningField === field) {
      setListeningField(null);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListeningField(field);
        setErrorMsg('');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        // Strip non-digits for numeric fields
        if (field === 'phone' || field === 'pincode' || field === 'capacity') {
          const digits = transcript.replace(/\D/g, '');
          setter(digits);
        } else {
          setter(transcript);
        }
      };

      recognition.onerror = (e: any) => {
        console.error("Speech error", e);
        setListeningField(null);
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

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (phone.length !== 10 || isNaN(Number(phone))) {
        setErrorMsg('Please enter a valid 10-digit mobile number');
        return;
      }
      if (pincode.length !== 6 || isNaN(Number(pincode))) {
        setErrorMsg('Please enter a valid 6-digit area pincode');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!role) {
        setErrorMsg('Please select your ecosystem role');
        return;
      }
      setStep(4);
    } else if (step === 4) {
      if (role === 'Aggregator') {
        if (!centerName.trim()) {
          setErrorMsg('Please enter your collection center name');
          return;
        }
        if (!dailyCapacity || Number(dailyCapacity) <= 0) {
          setErrorMsg('Please enter a valid daily capacity in KG');
          return;
        }
      } else if (role === 'Brand') {
        if (!companyName.trim()) {
          setErrorMsg('Please enter your company name');
          return;
        }
      }
      setStep(5);
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (step > 1) {
      setStep(prev => prev - 1);
    } else {
      onCancel();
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
      name,
      phone,
      pincode,
      role: role as EcosystemRole,
      roleData,
      createdAt: new Date().toISOString()
    };

    onComplete(newUser);
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[480px]">
      
      {/* Top Header inside wizard */}
      <div className="text-center mb-4">
        <div className="flex justify-center mb-3">
          <RivetedBinIcon className="w-12 h-12" />
        </div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl tracking-tight text-white uppercase">
          {step === 1 && "What is your name?"}
          {step === 2 && "Contact & Area"}
          {step === 3 && "Ecosystem Role"}
          {step === 4 && (role === 'Aggregator' ? "Hub Configuration" : "Brand Profile")}
          {step === 5 && "Verification Ready!"}
        </h2>
        <p className="text-xs text-rust-500 font-mono tracking-wider uppercase font-semibold mt-1">
          Step {step} of 5 — {step === 1 && "Identity"} {step === 2 && "Verification"} {step === 3 && "Capacity"} {step === 4 && "Parameters"} {step === 5 && "Finish"}
        </p>
      </div>

      {/* Main Form Screens wrapper */}
      <div className="flex-grow flex flex-col justify-center my-4">
        {errorMsg && (
          <div className="mb-4 bg-rust-950/40 border border-rust-500/30 text-rust-400 p-3 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: NAME */}
        {step === 1 && (
          <div className="space-y-3">
            <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">YOUR FULL NAME</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g., Sanjay Kumar" 
                className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-4 px-5 text-lg font-display focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all font-semibold"
              />
              <button 
                type="button"
                onClick={() => triggerSpeech('name', setName)}
                className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                  listeningField === 'name' 
                    ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                    : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                }`}
                title="Speak Name"
              >
                {listeningField === 'name' ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
            </div>
            <p className="text-xs text-charcoal-400 font-mono">Tap the microphone icon to speak your name, or type manually.</p>
          </div>
        )}

        {/* STEP 2: PHONE & PINCODE */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">10-DIGIT MOBILE NUMBER</label>
              <div className="flex gap-2">
                <input 
                  type="tel" 
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210" 
                  className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-3.5 px-4 text-base font-mono tracking-wider focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all"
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
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">6-DIGIT PINCODE</label>
              <div className="flex gap-2">
                <input 
                  type="tel" 
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="400001" 
                  className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-2xl py-3.5 px-4 text-base font-mono tracking-wider focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all"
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

        {/* STEP 3: ECOSYSTEM ROLE */}
        {step === 3 && (
          <div className="space-y-3">
            <span className="block text-center text-xs font-bold text-rust-500 uppercase tracking-widest font-mono mb-2">CHOOSE YOUR SYSTEM ROLE</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Picker */}
              <button 
                type="button"
                onClick={() => { setRole('Picker'); setErrorMsg(''); }}
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all cursor-pointer text-center gap-2 ${
                  role === 'Picker' 
                    ? 'bg-rust-950/40 border-rust-500 text-white' 
                    : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500/50 hover:text-white'
                }`}
              >
                <div className="p-2 bg-charcoal-800 rounded-xl border border-charcoal-700">
                  <Truck className={`w-8 h-8 ${role === 'Picker' ? 'text-rust-500' : 'text-charcoal-400'}`} />
                </div>
                <span className="font-display font-extrabold text-base uppercase tracking-wide">PICKER</span>
                <span className="text-[10px] text-charcoal-400 leading-tight">Logs collected waste & gets payouts</span>
              </button>

              {/* Aggregator */}
              <button 
                type="button"
                onClick={() => { setRole('Aggregator'); setErrorMsg(''); }}
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all cursor-pointer text-center gap-2 ${
                  role === 'Aggregator' 
                    ? 'bg-rust-950/40 border-rust-500 text-white' 
                    : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500/50 hover:text-white'
                }`}
              >
                <div className="p-2 bg-charcoal-800 rounded-xl border border-charcoal-700">
                  <ClipboardCheck className={`w-8 h-8 ${role === 'Aggregator' ? 'text-rust-500' : 'text-charcoal-400'}`} />
                </div>
                <span className="font-display font-extrabold text-base uppercase tracking-wide">AGGREGATOR</span>
                <span className="text-[10px] text-charcoal-400 leading-tight">Weighs, verifies & batches waste</span>
              </button>

              {/* Brand */}
              <button 
                type="button"
                onClick={() => { setRole('Brand'); setErrorMsg(''); }}
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all cursor-pointer text-center gap-2 ${
                  role === 'Brand' 
                    ? 'bg-rust-950/40 border-rust-500 text-white' 
                    : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500/50 hover:text-white'
                }`}
              >
                <div className="p-2 bg-charcoal-800 rounded-xl border border-charcoal-700">
                  <Award className={`w-8 h-8 ${role === 'Brand' ? 'text-rust-500' : 'text-charcoal-400'}`} />
                </div>
                <span className="font-display font-extrabold text-base uppercase tracking-wide">BRAND</span>
                <span className="text-[10px] text-charcoal-400 leading-tight">Purchases verified EPR credits</span>
              </button>

            </div>
          </div>
        )}

        {/* STEP 4: ROLE DETAILS */}
        {step === 4 && role === 'Aggregator' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">COLLECTION CENTER NAME</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={centerName}
                  onChange={(e) => setCenterName(e.target.value)}
                  placeholder="E.g., Green Earth Hub" 
                  className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all font-semibold"
                />
                <button 
                  type="button"
                  onClick={() => triggerSpeech('centerName', setCenterName)}
                  className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                    listeningField === 'centerName' 
                      ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                      : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                  }`}
                >
                  {listeningField === 'centerName' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">DAILY CAPACITY (IN KG)</label>
              <input 
                type="number" 
                value={dailyCapacity}
                onChange={(e) => setDailyCapacity(e.target.value)}
                placeholder="E.g., 1000" 
                className="w-full bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 font-mono focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all"
              />
            </div>
          </div>
        )}

        {step === 4 && role === 'Brand' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">COMPANY NAME</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="E.g., Unilever Industries" 
                  className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all font-semibold"
                />
                <button 
                  type="button"
                  onClick={() => triggerSpeech('companyName', setCompanyName)}
                  className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                    listeningField === 'companyName' 
                      ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                      : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                  }`}
                >
                  {listeningField === 'companyName' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-rust-500 uppercase tracking-widest font-mono">PRODUCT SECTOR</label>
              <div className="grid grid-cols-2 gap-2">
                {['Beauty', 'FMCG', 'E-commerce', 'Electronics'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProductCategory(cat)}
                    className={`py-2.5 px-3 rounded-xl border-2 transition-all font-display text-xs font-bold uppercase tracking-wider cursor-pointer ${
                      productCategory === cat 
                        ? 'bg-rust-500 border-rust-500 text-white' 
                        : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500/50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: START */}
        {step === 5 && (
          <div className="text-center space-y-3 py-4">
            <div className="w-16 h-16 rounded-full bg-rust-950/60 border-2 border-rust-500 flex items-center justify-center mx-auto text-rust-500 animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-white uppercase tracking-wide">ACCOUNT VERIFIED</h3>
            <p className="text-xs text-charcoal-400 max-w-sm mx-auto leading-relaxed">
              Your profile is compiled. Your device has been successfully configured onto the <strong>KABAADAI</strong> EPR Compliance ledger.
            </p>
          </div>
        )}
      </div>

      {/* Footer wizard controls */}
      <div className="border-t border-charcoal-700/60 pt-4 mt-2 flex items-center justify-between">
        <button 
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-charcoal-900 hover:bg-charcoal-700 border border-charcoal-700 hover:border-charcoal-600 rounded-xl text-xs font-semibold font-display uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 1 ? "Exit" : "Back"}
        </button>

        {/* Progress dots */}
        <div className="hidden sm:flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map(dot => (
            <div 
              key={dot}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                dot === step 
                  ? 'bg-rust-500 w-5' 
                  : dot < step 
                    ? 'bg-rust-900' 
                    : 'bg-charcoal-700'
              }`}
            />
          ))}
        </div>

        {step < 5 ? (
          <button 
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-rust-500 hover:bg-rust-400 text-white font-bold font-display uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button 
            type="button"
            onClick={handleFinish}
            className="flex items-center gap-2 px-6 py-2.5 bg-rust-500 hover:bg-rust-400 text-white font-extrabold font-display uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-rust-950/50 cursor-pointer animate-pulse"
          >
            LAUNCH PORTAL
          </button>
        )}
      </div>

    </div>
  );
};
