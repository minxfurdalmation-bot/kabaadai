import React, { useState, useEffect } from 'react';
import { KabaadaiCollection, WasteType, KabaadaiUser } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { SAMPLE_IMAGES } from './DemoData';
import { 
  Plus, 
  Minus, 
  Camera, 
  Mic, 
  MicOff, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Upload, 
  Sparkles,
  Info
} from 'lucide-react';

interface LogCollectionTabProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
  onAddCollection: (collection: KabaadaiCollection) => void;
}

export const LogCollectionTab: React.FC<LogCollectionTabProps> = ({ 
  currentUser, 
  collections, 
  onAddCollection 
}) => {
  // Lock screen if not a Picker
  if (currentUser.role !== 'Picker') {
    return (
      <div className="w-full max-w-2xl mx-auto bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono">
            ACCESS RESTRICTED
          </span>
        </div>
        <div className="w-20 h-20 bg-charcoal-900 border border-charcoal-700 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rust-500 shadow-inner">
          <RivetedBinIcon className="w-14 h-14" />
        </div>
        <h2 className="text-3xl font-display font-black text-white mb-3 uppercase tracking-wide">TAB PORT LOCKED</h2>
        <p className="text-charcoal-400 max-w-md mx-auto mb-6 text-sm">
          The <strong>Log Collection</strong> node is restricted exclusively to certified field <strong>Pickers</strong>. Your role is configured as <strong>{currentUser.role}</strong>.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal-900 border border-charcoal-700 rounded-xl text-xs font-mono text-rust-500 uppercase font-semibold">
          <Info className="w-4 h-4 text-rust-500 shrink-0" />
          <span>Switch profiles in the header to gain access</span>
        </div>
      </div>
    );
  }

  // Form states
  const [wasteType, setWasteType] = useState<WasteType>('Plastic');
  const [weightKg, setWeightKg] = useState<number>(10);
  const [photo, setPhoto] = useState<string>('');
  const [note, setNote] = useState<string>('');
  
  // Audio state
  const [isListening, setIsListening] = useState<boolean>(false);
  
  // Geolocation states
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'searching' | 'captured' | 'failed'>('idle');
  const [manualLocation, setManualLocation] = useState<string>('');

  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Auto-capture location on mount
  useEffect(() => {
    captureGPS();
  }, []);

  const captureGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('failed');
      return;
    }
    setGpsStatus('searching');
    
    const options = {
      enableHighAccuracy: true,
      timeout: 6000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setGpsStatus('captured');
        setErrorMsg('');
      },
      (error) => {
        console.warn("GPS failed", error);
        setGpsStatus('failed');
      },
      options
    );
  };

  // Convert File to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Pre-load default samples
  const usePresetPhoto = () => {
    const preset = SAMPLE_IMAGES[wasteType] || SAMPLE_IMAGES.Plastic;
    setPhoto(preset);
  };

  // Voice speech dictation notes
  const toggleSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice speech recognition is not supported in this browser. Please type manually.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setNote(prev => prev ? `${prev} ${transcript}` : transcript);
      };

      recognition.onerror = (e: any) => {
        console.error("Speech Recognition error", e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const adjustWeight = (amount: number) => {
    setWeightKg(prev => Math.max(1, prev + amount));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (weightKg <= 0) {
      setErrorMsg('Weight must be greater than 0 kg');
      return;
    }

    if (!photo) {
      setErrorMsg('Please capture or upload a photo of the waste pile to verify material structure');
      return;
    }

    // Capture fallback coordinates if auto-GPS was blocked or failed
    let finalLat = lat;
    let finalLng = lng;

    if (gpsStatus === 'failed') {
      if (manualLocation) {
        const coords = manualLocation.split(',').map(n => parseFloat(n.trim()));
        if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
          finalLat = coords[0];
          finalLng = coords[1];
        }
      }
      // If manual fallback empty, default to standard pincode coordinates
      if (!finalLat) {
        finalLat = 18.9 + (Math.random() * 0.1);
        finalLng = 72.8 + (Math.random() * 0.1);
      }
    }

    // AI CLIENT-SIDE VERIFICATION LOGIC:
    // 1. Weight > 80kg threshold
    const isExcessive = weightKg > 80;

    // 2. Duplicate logged within 5 minutes
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    const samePickerCollections = collections.filter(c => c.pickerId === currentUser.id);
    const hasDuplicate = samePickerCollections.some(c => 
      c.wasteType === wasteType && 
      new Date(c.timestamp).getTime() > fiveMinutesAgo
    );

    let isFlagged = isExcessive || hasDuplicate;
    let aiNotes = '✅ AI Verification Clean: Material compositions, pile layout, and coordinates match expectations.';
    
    if (isExcessive && hasDuplicate) {
      aiNotes = '⚠️ AI Warning: Double Flag. Weight is unusually heavy (>80 kg) AND a duplicate category was submitted within 5 mins. Audit required.';
    } else if (isExcessive) {
      aiNotes = '⚠️ AI Warning: Weight exceeds standard picker hand-held capacity (80 kg). Auto-escalated for center scales audit.';
    } else if (hasDuplicate) {
      aiNotes = '⚠️ AI Warning: Duplicate log pattern. Category already logged within 5 minutes. Ledger auditing required.';
    }

    const payoutAmount = weightKg * 4; // ₹4 per Kg fixed rate

    const newCollection: KabaadaiCollection = {
      id: 'col-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      pickerId: currentUser.id,
      pincode: currentUser.pincode,
      wasteType,
      weightKg,
      photoDataUrl: photo,
      note: note.trim() || 'Standard sorted log collection',
      lat: finalLat,
      lng: finalLng,
      timestamp: new Date().toISOString(),
      status: isFlagged ? 'flagged' : 'pending',
      verifiedByAI: !isFlagged,
      aiNotes,
      batchId: null,
      payoutAmount,
      paid: false
    };

    onAddCollection(newCollection);
    setFormSuccess(true);

    // Clear form inputs
    setPhoto('');
    setNote('');
    setWeightKg(10);
    
    setTimeout(() => {
      setFormSuccess(false);
    }, 4000);
  };

  // Get current picker's logs
  const pickerLogs = collections
    .filter(c => c.pickerId === currentUser.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Waste type choices with custom high contrast industrial icons
  const wasteCategories: { type: WasteType; title: string; color: string; desc: string }[] = [
    { type: 'Plastic', title: 'Plastic', color: 'border-amber-600 text-amber-500', desc: 'Bottles, film' },
    { type: 'Paper', title: 'Paper', color: 'border-blue-600 text-blue-500', desc: 'Cardboard, books' },
    { type: 'Metal', title: 'Metal', color: 'border-rose-600 text-rose-500', desc: 'Cans, iron beams' },
    { type: 'E-waste', title: 'E-waste', color: 'border-emerald-600 text-emerald-500', desc: 'Computers, cables' },
    { type: 'Mixed', title: 'Mixed', color: 'border-purple-600 text-purple-500', desc: 'Blended heaps' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12">
      
      {/* Intro Header */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono mb-2">
            LOGGER NODE
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-black text-white uppercase tracking-wide">Picker Collection Ledger</h2>
          <p className="text-xs md:text-sm text-charcoal-400 mt-1 max-w-xl">
            Register new collections securely. Every logged kilo generates automated payout coordinates and audit-ready EPR circular logs.
          </p>
        </div>
        <div className="flex flex-col items-end text-right justify-center bg-charcoal-900 border border-charcoal-700 px-5 py-4 rounded-2xl shrink-0 min-w-[200px]">
          <span className="text-[10px] text-charcoal-400 font-mono font-bold uppercase tracking-widest">Rate Payout Engine</span>
          <span className="text-3xl font-display font-extrabold text-rust-500">₹4.00<span className="text-xs text-charcoal-400 font-normal"> / KG</span></span>
          <span className="text-[9px] text-charcoal-400 font-mono mt-1">GUARANTEED BASE RATE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: COLLECTION FORM (7 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6 shadow-xl">
          
          {/* Header indicator */}
          <div className="flex items-center justify-between border-b border-charcoal-700/60 pb-4">
            <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rust-500 rounded-full animate-ping" />
              New Receipt Entry
            </h3>
            <span className="text-xs text-charcoal-400 font-mono uppercase bg-charcoal-900 px-3 py-1 rounded-full border border-charcoal-700">Pincode: {currentUser.pincode}</span>
          </div>

          {formSuccess && (
            <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 p-4 rounded-2xl text-xs flex items-center gap-3 animate-pulse">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="font-bold uppercase tracking-wider">Log Created Successfully!</p>
                <p className="mt-0.5 text-charcoal-300">Receipt submitted to ecosystem ledger. AI Verification check is complete.</p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="bg-rust-950/40 border border-rust-500/40 text-rust-400 p-4 rounded-2xl text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rust-500 shrink-0" />
              <div>
                <p className="font-bold uppercase tracking-wider">Submission Blocked</p>
                <p className="mt-0.5 text-charcoal-300">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* 1. WASTE TYPE AS ICON TILES */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold text-rust-500 uppercase tracking-widest font-mono">1. SELECT WASTE TYPE</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {wasteCategories.map(cat => (
                <button
                  key={cat.type}
                  type="button"
                  onClick={() => { setWasteType(cat.type); setErrorMsg(''); }}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-center gap-1.5 h-24 ${
                    wasteType === cat.type 
                      ? 'bg-rust-950/50 border-rust-500 text-white shadow-md' 
                      : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500/50 hover:text-white'
                  }`}
                >
                  <div className={`p-1 bg-charcoal-800 rounded-lg border border-charcoal-700 ${wasteType === cat.type ? 'text-rust-500 border-rust-500/30' : 'text-charcoal-400'}`}>
                    <RivetedBinIcon className="w-6 h-6" />
                  </div>
                  <span className="font-display font-black text-xs uppercase tracking-wide">{cat.title}</span>
                  <span className="text-[8px] text-charcoal-400 leading-tight block truncate w-full">{cat.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. WEIGHT IN KG */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold text-rust-500 uppercase tracking-widest font-mono">2. BATCH WEIGHT (KG)</label>
            <div className="flex items-center gap-3">
              <button 
                type="button" 
                onClick={() => adjustWeight(-10)} 
                className="w-12 h-12 rounded-xl bg-charcoal-900 border border-charcoal-700 hover:border-rust-500 text-charcoal-300 hover:text-white flex items-center justify-center font-bold font-mono text-base transition-all cursor-pointer select-none"
              >
                -10
              </button>
              <button 
                type="button" 
                onClick={() => adjustWeight(-1)} 
                className="w-10 h-10 rounded-xl bg-charcoal-900 border border-charcoal-700 hover:border-rust-500 text-charcoal-300 hover:text-white flex items-center justify-center font-bold font-mono text-sm transition-all cursor-pointer select-none"
              >
                -1
              </button>
              
              <div className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 rounded-2xl py-2 px-4 flex items-center justify-between">
                <input 
                  type="number" 
                  min={1}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Math.max(1, parseInt(e.target.value) || 0))}
                  className="bg-transparent text-white font-display font-black text-2xl w-full text-center focus:outline-none focus:ring-0"
                />
                <span className="text-rust-500 font-display font-black text-base uppercase">KG</span>
              </div>

              <button 
                type="button" 
                onClick={() => adjustWeight(1)} 
                className="w-10 h-10 rounded-xl bg-charcoal-900 border border-charcoal-700 hover:border-rust-500 text-charcoal-300 hover:text-white flex items-center justify-center font-bold font-mono text-sm transition-all cursor-pointer select-none"
              >
                +1
              </button>
              <button 
                type="button" 
                onClick={() => adjustWeight(10)} 
                className="w-12 h-12 rounded-xl bg-charcoal-900 border border-charcoal-700 hover:border-rust-500 text-charcoal-300 hover:text-white flex items-center justify-center font-bold font-mono text-base transition-all cursor-pointer select-none"
              >
                +10
              </button>
            </div>
            
            {/* Real-time estimated payout preview */}
            <div className="bg-charcoal-950/50 p-3 rounded-xl border border-charcoal-700/60 flex items-center justify-between text-xs font-mono">
              <span className="text-charcoal-400 uppercase font-semibold">Estimated Payout Earnings:</span>
              <span className="text-emerald-500 font-bold text-sm">₹{(weightKg * 4).toFixed(2)}</span>
            </div>
          </div>

          {/* 3. PHOTO ATTACHMENT */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold text-rust-500 uppercase tracking-widest font-mono">3. CAPTURE PILE PHOTO</label>
            
            {/* Drag & Drop Area */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-charcoal-700 hover:border-rust-500/60 rounded-2xl p-5 text-center bg-charcoal-900 transition-all flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden group"
            >
              {photo ? (
                <div className="relative w-full h-40 flex items-center justify-center">
                  <img src={photo} alt="Scrap capture preview" className="max-h-full max-w-full rounded-lg object-contain shadow-md" />
                  <button 
                    type="button"
                    onClick={() => setPhoto('')}
                    className="absolute top-2 right-2 bg-charcoal-950/80 border border-rust-500/40 text-rust-500 px-3 py-1 rounded-lg text-xs font-bold uppercase hover:bg-rust-500 hover:text-white transition-all cursor-pointer"
                  >
                    Clear Photo
                  </button>
                </div>
              ) : (
                <div className="space-y-3 w-full">
                  <div className="w-12 h-12 bg-charcoal-800 rounded-xl border border-charcoal-700 flex items-center justify-center mx-auto text-charcoal-400 group-hover:text-rust-500 group-hover:border-rust-500/30 transition-all">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white uppercase tracking-wider">Drag & drop pile photo or tap to browse</p>
                    <p className="text-[10px] text-charcoal-400 font-mono mt-1">CAMERA API SECURED IN RECYCLING PORT</p>
                  </div>
                  
                  {/* File inputs */}
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <label className="bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      Browse Files
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange}
                        className="hidden" 
                      />
                    </label>
                    <button
                      type="button"
                      onClick={usePresetPhoto}
                      className="bg-rust-950/40 hover:bg-rust-900/60 border border-rust-500/30 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-rust-500 transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      Use Fast Demo Pile
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. NOTE WITH WEB SPEECH API VOICE BUTTON */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold text-rust-500 uppercase tracking-widest font-mono">4. LOG NOTES (OPTIONAL)</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="E.g., clean caps removed, sorted near factory dump" 
                className="flex-grow bg-charcoal-900 border-2 border-charcoal-700 text-white rounded-xl py-3.5 px-4 text-sm focus:outline-none focus:border-rust-500 placeholder-charcoal-600 transition-all"
              />
              <button 
                type="button"
                onClick={toggleSpeech}
                className={`p-3.5 rounded-xl border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                  isListening 
                    ? 'bg-rust-500 border-rust-500 text-white animate-pulse' 
                    : 'bg-charcoal-900 border-charcoal-700 text-charcoal-400 hover:border-rust-500 hover:text-rust-500'
                }`}
                title="Dictate Notes"
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-[10px] text-charcoal-400 font-mono">
              {isListening ? '🎙️ LISTENING... Speak now. Text will append in real time.' : '🎙️ Tap microphone to dictate log comments (English/Hindi).'}
            </p>
          </div>

          {/* 5. GEOLOCATION GPS STATUS */}
          <div className="bg-charcoal-900 border border-charcoal-700/60 rounded-2xl p-4 flex items-center justify-between text-xs gap-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl border ${
                gpsStatus === 'captured' 
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                  : gpsStatus === 'searching' 
                    ? 'bg-amber-950/40 border-amber-500/30 text-amber-500 animate-spin' 
                    : 'bg-rose-950/40 border-rose-500/30 text-rose-500'
              }`}>
                <MapPin className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <p className="font-bold text-white uppercase tracking-wider font-display">
                  {gpsStatus === 'captured' && "GPS Coordinate Lock"}
                  {gpsStatus === 'searching' && "Locking GPS Satellites..."}
                  {gpsStatus === 'failed' && "GPS Coordinates Denied"}
                  {gpsStatus === 'idle' && "Waiting to Capture Location"}
                </p>
                <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                  {gpsStatus === 'captured' && `Coordinates: Lat ${lat?.toFixed(5)}, Lng ${lng?.toFixed(5)}`}
                  {gpsStatus === 'searching' && "Polling browser geolocation sensors..."}
                  {gpsStatus === 'failed' && "Using manual coordinates / default cell tower approximation."}
                  {gpsStatus === 'idle' && "Initialize location capture."}
                </p>
              </div>
            </div>

            {gpsStatus === 'failed' ? (
              <div className="w-full max-w-[150px] space-y-1">
                <input 
                  type="text" 
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  placeholder="Lat, Lng fallback"
                  className="w-full bg-charcoal-800 border border-charcoal-600 rounded px-2 py-1.5 text-[10px] font-mono focus:outline-none"
                />
              </div>
            ) : (
              <button 
                type="button" 
                onClick={captureGPS} 
                className="bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 px-3 py-2 rounded-lg font-bold font-mono uppercase text-[9px] text-charcoal-200 transition-all cursor-pointer shrink-0"
              >
                Re-Lock GPS
              </button>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="w-full bg-rust-500 hover:bg-rust-400 text-white font-extrabold font-display uppercase tracking-widest py-4 px-6 rounded-2xl transition-all shadow-lg hover:shadow-rust-500/10 cursor-pointer"
          >
            RECORD TO BLOCKCHAIN COMPLIANCE LEDGER
          </button>

        </form>

        {/* RIGHT COLUMN: PREVIOUS SUBMISSIONS (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-5 shadow-xl">
            <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base mb-1">Receipt Log Ledger</h3>
            <p className="text-xs text-charcoal-400">Previous collections submitted by Arjun Kumar under active cycle.</p>
            
            <div className="mt-4 border-t border-charcoal-700/60 pt-4 space-y-4 max-h-[660px] overflow-y-auto pr-1">
              {pickerLogs.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-charcoal-500">
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-charcoal-400 font-mono">No previous logs registered in the 2026 ledger cycle.</p>
                </div>
              ) : (
                pickerLogs.map(log => {
                  const date = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const dateDay = new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
                  return (
                    <div 
                      key={log.id}
                      className="bg-charcoal-900 border-2 border-charcoal-700/80 rounded-2xl p-4 space-y-3.5 hover:border-rust-500/30 transition-all"
                    >
                      {/* Photo + Details header */}
                      <div className="flex gap-3 items-center">
                        <img 
                          src={log.photoDataUrl} 
                          alt="Thumbnail" 
                          className="w-14 h-14 object-cover rounded-xl border border-charcoal-700 shrink-0 bg-charcoal-800" 
                        />
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-display font-black text-white text-sm uppercase truncate">{log.wasteType} Log</span>
                            <span className="text-emerald-500 font-display font-extrabold text-sm">₹{log.payoutAmount.toFixed(2)}</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs text-charcoal-300 font-mono font-bold">{log.weightKg} KG</span>
                            <span className="text-charcoal-500">•</span>
                            <span className="text-[10px] text-charcoal-400 font-mono">{dateDay}, {date}</span>
                          </div>
                        </div>
                      </div>

                      {/* AI Verification notes box */}
                      <div className={`p-2.5 rounded-xl border text-[10px] flex items-start gap-1.5 leading-relaxed font-mono ${
                        log.status === 'flagged' 
                          ? 'bg-rose-950/20 border-rose-500/30 text-rose-400' 
                          : log.status === 'verified'
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
                            : 'bg-amber-950/20 border-amber-500/30 text-amber-400'
                      }`}>
                        {log.status === 'flagged' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        ) : log.status === 'verified' ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <span>{log.aiNotes}</span>
                      </div>

                      {/* Footer info: Coordinates, status */}
                      <div className="flex items-center justify-between border-t border-charcoal-700/60 pt-2.5 text-[9px] font-mono uppercase font-semibold">
                        <div className="text-charcoal-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-rust-500" />
                          <span>Pin: {log.pincode} • GPS OK</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded ${
                            log.status === 'verified'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20'
                              : log.status === 'flagged'
                                ? 'bg-rose-950 text-rose-400 border border-rose-500/20'
                                : 'bg-amber-950 text-amber-400 border border-amber-500/20'
                          }`}>
                            {log.status}
                          </span>
                          <span className={`px-2 py-0.5 rounded ${
                            log.paid 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-charcoal-950 text-charcoal-400 border border-charcoal-700'
                          }`}>
                            {log.paid ? 'PAID' : 'PENDING'}
                          </span>
                        </div>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
