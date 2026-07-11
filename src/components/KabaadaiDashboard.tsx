import React, { useState, useEffect } from 'react';
import { KabaadaiCollection, KabaadaiUser, KabaadaiCertificate, KabaadaiBatch, WasteType } from '../types';
import { 
  Building, 
  Trash2, 
  ShieldAlert, 
  AlertTriangle, 
  MapPin, 
  Cpu, 
  CheckCircle2, 
  TrendingUp, 
  ArrowUpRight, 
  Scale, 
  Clock, 
  BarChart3, 
  Crown, 
  Medal,
  Award,
  Plus,
  Coins
} from 'lucide-react';

interface KabaadaiDashboardProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
  batches: KabaadaiBatch[];
  certificates: KabaadaiCertificate[];
}

interface BrandTarget {
  brandId: string;
  annualPackagingKg: number;
  eprPercent: number;
  targetKg: number;
}

export const KabaadaiDashboard: React.FC<KabaadaiDashboardProps> = ({
  currentUser,
  collections,
  batches,
  certificates
}) => {
  // Brand target local state
  const [annualVolume, setAnnualVolume] = useState<string>('');
  const [brandTargets, setBrandTargets] = useState<BrandTarget[]>([]);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Load brand targets from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('kabaadai_brand_targets');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setBrandTargets(Array.isArray(parsed) ? parsed : [parsed]);
      } catch (e) {
        console.error("Error reading kabaadai_brand_targets", e);
      }
    }
  }, []);

  // Find target for active brand
  const activeBrandTarget = brandTargets.find(t => t.brandId === currentUser.id);

  // Set initial form state when target loads
  useEffect(() => {
    if (activeBrandTarget && !annualVolume) {
      setAnnualVolume(activeBrandTarget.annualPackagingKg.toString());
    }
  }, [activeBrandTarget]);

  // Determine EPR band based on productCategory
  const category = currentUser.roleData.productCategory || 'Beauty';
  
  const getEprBand = (cat: string) => {
    switch (cat) {
      case 'Beauty':
        return { current: 40, f2028: 70, label: 'Beauty (Flexible & Custom Plastics)' };
      case 'FMCG':
        return { current: 50, f2028: 80, label: 'FMCG / Food packaging (Category I & II)' };
      case 'E-commerce':
        return { current: 45, f2028: 75, label: 'E-commerce wrap & flexible plastics' };
      case 'Electronics':
        return { current: 30, f2028: 60, label: 'Electronics heavy casing & composite' };
      default:
        return { current: 35, f2028: 65, label: 'General polymer packaging' };
    }
  };

  const band = getEprBand(category);

  // Handle saving annual packaging weight
  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const volumeNum = Number(annualVolume);
    if (isNaN(volumeNum) || volumeNum <= 0) return;

    const targetKgValue = Math.round(volumeNum * (band.current / 100));

    const updatedTarget: BrandTarget = {
      brandId: currentUser.id,
      annualPackagingKg: volumeNum,
      eprPercent: band.current,
      targetKg: targetKgValue
    };

    // Filter out old entry for same brand
    const filtered = brandTargets.filter(t => t.brandId !== currentUser.id);
    const newTargets = [...filtered, updatedTarget];

    setBrandTargets(newTargets);
    localStorage.setItem('kabaadai_brand_targets', JSON.stringify(newTargets));
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // --- COMPUTE BRAND COPILOT STATS ---
  // Sum tonnage certified from certificates for this brand
  const brandCerts = certificates.filter(c => c.brandId === currentUser.id);
  const certifiedTonnageSum = brandCerts.reduce((acc, curr) => acc + curr.tonnageCredited, 0);
  const certifiedKg = certifiedTonnageSum * 1000; // 1 Tonne = 1000 Kg

  const targetKg = activeBrandTarget ? activeBrandTarget.targetKg : 0;
  const progressPercent = targetKg > 0 ? Math.min(100, Math.round((certifiedKg / targetKg) * 100)) : 0;

  // Platform Margin: (costToBrand summed) minus (payoutAmount summed across certified collections)
  // Let's find all collection IDs involved in this brand's certified batches
  const certifiedBatchIds = brandCerts.reduce((acc: string[], cert) => {
    return [...acc, ...cert.batchIds];
  }, []);

  const certifiedBatches = batches.filter(b => certifiedBatchIds.includes(b.id));
  const certifiedCollectionIds = certifiedBatches.reduce((acc: string[], b) => {
    return [...acc, ...b.collectionIds];
  }, []);

  const certifiedCollections = collections.filter(col => certifiedCollectionIds.includes(col.id));
  
  const payoutAmountSum = certifiedCollections.reduce((acc, col) => acc + (col.payoutAmount || (col.weightKg * 4)), 0);
  const costToBrandSum = brandCerts.reduce((acc, cert) => acc + cert.costToBrand, 0);
  
  // Platform Margin
  const platformMargin = costToBrandSum - payoutAmountSum;

  // Compliance short fall calculation
  const shortfallKg = Math.max(0, targetKg - certifiedKg);
  const mockFinePerDay = 100000; // ₹1 Lakh
  const activeDeficit = shortfallKg > 0;

  // --- FRAUD DETECTION ENGINE (Client-side rules only) ---
  const fraudFlags: Array<{
    id: string;
    pickerId: string;
    reason: string;
    timestamp: string;
    type: 'weight' | 'time' | 'location';
    details: string;
  }> = [];

  // 1. Group collections by picker and day to find if total logged weight > 100kg in a single day
  const collectionsByPickerAndDay: { [key: string]: KabaadaiCollection[] } = {};
  
  collections.forEach(col => {
    const day = col.timestamp.substring(0, 10); // YYYY-MM-DD
    const key = `${col.pickerId}_${day}`;
    if (!collectionsByPickerAndDay[key]) {
      collectionsByPickerAndDay[key] = [];
    }
    collectionsByPickerAndDay[key].push(col);
  });

  Object.entries(collectionsByPickerAndDay).forEach(([key, list]) => {
    const [pickerId, day] = key.split('_');
    const totalWeight = list.reduce((sum, c) => sum + c.weightKg, 0);
    if (totalWeight > 100) {
      // Create a single fraud ticket for this picker on this day
      fraudFlags.push({
        id: `flag-wt-${pickerId}-${day}`,
        pickerId,
        reason: '⚠️ High weight volume in single day (>100 KG)',
        timestamp: list[0].timestamp,
        type: 'weight',
        details: `Logged total of ${totalWeight.toFixed(1)} KG on ${new Date(day).toLocaleDateString()}`
      });
    }
  });

  // 2. Scan picker collections for any two submissions within 5 minutes of each other
  const collectionsByPicker: { [key: string]: KabaadaiCollection[] } = {};
  collections.forEach(col => {
    if (!collectionsByPicker[col.pickerId]) {
      collectionsByPicker[col.pickerId] = [];
    }
    collectionsByPicker[col.pickerId].push(col);
  });

  Object.entries(collectionsByPicker).forEach(([pickerId, list]) => {
    // Sort chronologically
    const sorted = [...list].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    for (let i = 0; i < sorted.length - 1; i++) {
      const timeA = new Date(sorted[i].timestamp).getTime();
      const timeB = new Date(sorted[i + 1].timestamp).getTime();
      const diffMinutes = Math.abs(timeB - timeA) / (1000 * 60);
      
      if (diffMinutes < 5) {
        fraudFlags.push({
          id: `flag-time-${sorted[i+1].id}`,
          pickerId,
          reason: '⏱️ Duplicate rapid log frequency (<5m gap)',
          timestamp: sorted[i+1].timestamp,
          type: 'time',
          details: `Log ID #${sorted[i].id.substring(4,9)} and #${sorted[i+1].id.substring(4,9)} submitted within ${Math.round(diffMinutes * 60)}s`
        });
      }
    }
  });

  // 3. Scan for missing geolocations
  collections.forEach(col => {
    if (col.lat === null || col.lng === null) {
      fraudFlags.push({
        id: `flag-loc-${col.id}`,
        pickerId: col.pickerId,
        reason: '📍 Geolocation payload missing / bypass',
        timestamp: col.timestamp,
        type: 'location',
        details: `Log ID #${col.id.substring(4,9)} submitted with zero scale coordinates GPS lock`
      });
    }
  });

  // Sort fraud flags by chronological order (newest first)
  const sortedFraudFlags = [...fraudFlags].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // --- HOTSPOTS REGIONAL LEDGER (Group by PINCODE) ---
  const pinHotspots: { [pincode: string]: { pincode: string; totalKg: number; count: number } } = {};
  collections.forEach(col => {
    if (!pinHotspots[col.pincode]) {
      pinHotspots[col.pincode] = { pincode: col.pincode, totalKg: 0, count: 0 };
    }
    pinHotspots[col.pincode].totalKg += col.weightKg;
    pinHotspots[col.pincode].count += 1;
  });

  // Rank hotspots by totalWeight collected
  const rankedHotspots = Object.values(pinHotspots).sort((a, b) => b.totalKg - a.totalKg);

  return (
    <div className="space-y-8 animate-fade-in" id="kabaadai-dashboard-panel">
      
      {/* BRAND COPILOT SECTION - ONLY VISIBLE TO BRANDS */}
      {currentUser.role === 'Brand' && (
        <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden" id="brand-copilot-card">
          <div className="absolute top-0 right-0 p-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono">
              EPR COPILOT
            </span>
          </div>

          <div>
            <h3 className="text-xl font-display font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Building className="w-5 h-5 text-rust-500" />
              Brand Compliance Copilot
            </h3>
            <p className="text-xs text-charcoal-400 mt-1 max-w-2xl leading-relaxed">
              Verify legal Extended Producer Responsibility (EPR) targets and compute compliance liabilities using live Indian state regulatory metrics.
            </p>
          </div>

          {/* Configuration Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Input Form Column */}
            <form onSubmit={handleSaveTarget} className="lg:col-span-5 bg-charcoal-900 border border-charcoal-700/80 p-5 rounded-2xl space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-rust-400 uppercase tracking-widest block">Sector Classification</span>
                <p className="text-sm font-bold text-white uppercase font-display">{band.label}</p>
                <div className="flex gap-4 text-[10px] font-mono text-charcoal-400 pt-1">
                  <span>Current obligation: <strong className="text-rust-500 font-bold">{band.current}%</strong></span>
                  <span>•</span>
                  <span>FY28 target: <strong className="text-emerald-500 font-bold">{band.f2028}%</strong></span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono font-bold text-charcoal-400 uppercase tracking-widest">
                  Annual Packaging Volume (KG)
                </label>
                <div className="flex gap-2">
                  <input 
                    type="number"
                    value={annualVolume}
                    onChange={(e) => setAnnualVolume(e.target.value)}
                    placeholder="Enter total volume, e.g. 50000"
                    className="flex-grow bg-charcoal-800 border-2 border-charcoal-700 text-white rounded-xl py-3 px-4 font-mono text-sm focus:outline-none focus:border-rust-500"
                  />
                  <button
                    type="submit"
                    className="bg-rust-500 hover:bg-rust-400 text-white text-[11px] font-extrabold font-display uppercase tracking-widest px-4 rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Set Target</span>
                  </button>
                </div>
              </div>

              {saveSuccess && (
                <div className="bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 py-2 px-3 rounded-lg text-[10px] font-mono font-bold text-center">
                  Target updated in EPR system register!
                </div>
              )}
            </form>

            {/* Calculations & Compliance Indicators */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* EPR Obligation Metrics block */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-charcoal-900 border border-charcoal-750 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[9px] text-charcoal-400 font-mono uppercase font-bold">Today Target</span>
                  <p className="text-lg font-mono font-black text-white">{(targetKg / 1000).toFixed(3)} T</p>
                  <p className="text-[8px] text-charcoal-500 font-mono uppercase font-bold">({targetKg.toLocaleString()} KG)</p>
                </div>
                
                <div className="bg-charcoal-900 border border-charcoal-750 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[9px] text-charcoal-400 font-mono uppercase font-bold">Certified Credits</span>
                  <p className="text-lg font-mono font-black text-emerald-500">{certifiedTonnageSum.toFixed(3)} T</p>
                  <p className="text-[8px] text-emerald-600 font-mono uppercase font-bold">({certifiedKg.toLocaleString()} KG)</p>
                </div>

                <div className="bg-charcoal-900 border border-charcoal-750 p-3.5 rounded-xl text-center space-y-1 col-span-2 md:col-span-1">
                  <span className="text-[9px] text-charcoal-400 font-mono uppercase font-bold">Platform Margin</span>
                  <p className="text-lg font-mono font-black text-rust-500">
                    ₹{platformMargin.toLocaleString()}
                  </p>
                  <p className="text-[8px] text-charcoal-500 font-mono uppercase font-bold">NET RECYCLING ARBITRAGE</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="bg-charcoal-900 border border-charcoal-750 p-4.5 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-charcoal-400 uppercase font-bold">
                  <span>EPR RETIREMENT Target PROGRESS</span>
                  <span className="text-white font-bold">{progressPercent}% Achieved</span>
                </div>
                
                <div className="w-full h-3 bg-charcoal-800 border border-charcoal-700 rounded-full p-0.5 overflow-hidden">
                  <div 
                    className="h-full bg-rust-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono text-charcoal-500 uppercase">
                  <span>0 KG</span>
                  <span>Shortfall: {shortfallKg.toLocaleString()} KG</span>
                  <span>{targetKg.toLocaleString()} KG Goal</span>
                </div>
              </div>

              {/* Compliance Risk Fine indicator line */}
              <div className={`p-4 rounded-xl border-2 font-mono text-xs flex items-center gap-3 ${
                activeDeficit 
                  ? 'bg-rose-950/20 border-rose-500/30 text-rose-400 animate-pulse' 
                  : targetKg > 0 
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' 
                    : 'bg-charcoal-900 border-charcoal-750 text-charcoal-400'
              }`}>
                <ShieldAlert className={`w-5 h-5 shrink-0 ${activeDeficit ? 'text-rose-500' : 'text-emerald-500'}`} />
                <div className="flex-grow min-w-0">
                  <p className="font-bold uppercase tracking-wider text-[10px]">
                    {activeDeficit ? 'COMPLIANCE RISK WARNING' : targetKg > 0 ? 'COMPLIANCE SECURED' : 'Awaiting Target Configuration'}
                  </p>
                  <p className="text-[9px] text-charcoal-400 mt-0.5 leading-relaxed">
                    {activeDeficit 
                      ? `Regulatory Liability fine estimating ₹1,00,000 (1 Lakh) per day for each day brand remains below target.`
                      : targetKg > 0 
                        ? 'Congratulations! Your legal corporate recycling targets are certified. Regulatory fine liability is ₹0.'
                        : 'Please enter your annual packaging volume to compute compliance status and potential fine risk.'
                    }
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* TWO COLUMNS GRAPHICS SECTION: FRAUD FLAGS & HOTSPOTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* FRAUD FLAGS PANEL (VISIBLE TO ALL ROLES) */}
        <div className="lg:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6" id="fraud-flags-panel">
          <div className="border-b border-charcoal-700/60 pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rust-500" />
                Double-Entry Fraud Flags
              </h3>
              <p className="text-xs text-charcoal-400 mt-0.5">Real-time validation engine flags anomalous field transactions on picker inputs.</p>
            </div>
            <span className="bg-rose-950 border border-rose-500/20 text-rose-400 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider">
              {sortedFraudFlags.length} ALERTS
            </span>
          </div>

          {sortedFraudFlags.length === 0 ? (
            <div className="text-center py-12 space-y-3 bg-charcoal-900/30 border border-charcoal-700/50 rounded-2xl">
              <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-emerald-500">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-xs font-mono text-charcoal-400 uppercase">SYSTEM CLEAR: Zero fraud anomalies detected.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {sortedFraudFlags.map(flag => (
                <div 
                  key={flag.id}
                  className="bg-charcoal-900 border border-charcoal-750 rounded-xl p-3.5 space-y-2 transition-all hover:border-rose-500/30 flex gap-3.5 items-start relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-rose-500" />
                  
                  <div className="p-2 bg-rose-950/20 border border-rose-500/20 rounded-lg text-rose-500 shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-grow">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-rose-400 font-bold uppercase tracking-wide">
                        {flag.reason}
                      </span>
                      <span className="text-[8px] font-mono text-charcoal-500 shrink-0">
                        {new Date(flag.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    <p className="text-[10px] text-white mt-1 leading-normal">
                      {flag.details}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] font-mono text-charcoal-400">
                      <span>Picker Code:</span>
                      <span className="text-charcoal-200 font-bold uppercase">
                        {flag.pickerId.substring(0, 10)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* REGIONAL HOTSPOTS (GROUPED BY PINCODE) */}
        <div className="lg:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6" id="hotspots-panel">
          <div className="border-b border-charcoal-700/60 pb-4">
            <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-rust-500" />
              Regional Waste Hotspots
            </h3>
            <p className="text-xs text-charcoal-400 mt-0.5">Ranked regional collection volumes organized dynamically by PIN Code.</p>
          </div>

          {rankedHotspots.length === 0 ? (
            <div className="text-center py-12 text-xs font-mono text-charcoal-500 uppercase">
              No regional coordinates captured yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {rankedHotspots.map((spot, index) => {
                const rank = index + 1;
                return (
                  <div 
                    key={spot.pincode}
                    className="bg-charcoal-900 border border-charcoal-750 rounded-xl p-3.5 flex items-center justify-between transition-all hover:bg-charcoal-900/60"
                  >
                    <div className="flex items-center gap-3">
                      {/* Visual rank icon badge */}
                      <div className="w-9 h-9 rounded-lg bg-charcoal-800 border border-charcoal-700 flex items-center justify-center shrink-0">
                        {rank === 1 ? (
                          <Crown className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                        ) : rank === 2 ? (
                          <Medal className="w-5 h-5 text-slate-300" />
                        ) : rank === 3 ? (
                          <Award className="w-5 h-5 text-amber-700" />
                        ) : (
                          <span className="font-mono text-xs font-bold text-charcoal-400">#{rank}</span>
                        )}
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rust-500 shrink-0" />
                          <p className="font-mono text-sm font-bold text-white tracking-wide">{spot.pincode}</p>
                        </div>
                        <p className="text-[9px] text-charcoal-500 font-mono uppercase mt-0.5">
                          {spot.count} {spot.count === 1 ? 'submission' : 'submissions'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-black text-rust-500 tracking-tight font-display">
                        {spot.totalKg.toLocaleString()} <span className="text-[10px] font-mono text-charcoal-400">KG</span>
                      </p>
                      <p className="text-[8px] font-mono text-emerald-500 uppercase font-bold">RECOVERED</p>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
