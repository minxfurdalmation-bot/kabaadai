import React, { useState } from 'react';
import { KabaadaiCollection, KabaadaiUser } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Search, 
  Database,
  Filter, 
  Package,
  Info,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface VerifyAggregateTabProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
  onUpdateCollectionStatus: (id: string, status: 'verified' | 'flagged', aiNotes?: string, paid?: boolean) => void;
  onCompileBatch: (collectionIds: string[]) => void;
}

export const VerifyAggregateTab: React.FC<VerifyAggregateTabProps> = ({
  currentUser,
  collections,
  onUpdateCollectionStatus,
  onCompileBatch
}) => {
  // Lock screen if not an Aggregator
  if (currentUser.role !== 'Aggregator') {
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
          The <strong>Verify & Aggregate</strong> node is restricted exclusively to certified regional <strong>Aggregators</strong>. Your active profile is configured as <strong>{currentUser.role}</strong>.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal-900 border border-charcoal-700 rounded-xl text-xs font-mono text-rust-500 uppercase font-semibold">
          <Info className="w-4 h-4 text-rust-500 shrink-0" />
          <span>Switch profiles in the header to gain access</span>
        </div>
      </div>
    );
  }

  // Filters state
  const [pincodeQuery, setPincodeQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [wasteFilter, setWasteFilter] = useState<string>('all');
  const [selectedForBatch, setSelectedForBatch] = useState<string[]>([]);
  const [batchSuccess, setBatchSuccess] = useState<boolean>(false);

  // Filter collections
  const filtered = collections.filter(col => {
    const matchesPin = pincodeQuery ? col.pincode.includes(pincodeQuery) : true;
    const matchesStatus = statusFilter === 'all' ? true : col.status === statusFilter;
    const matchesWaste = wasteFilter === 'all' ? true : col.wasteType === wasteFilter;
    return matchesPin && matchesStatus && matchesWaste;
  });

  // Capacity calculations
  const verifiedCapacityUsed = collections
    .filter(c => c.status === 'verified')
    .reduce((acc, curr) => acc + curr.weightKg, 0);

  const totalCapacity = currentUser.roleData.dailyCapacity || 2000;
  const capacityPercent = Math.min(100, Math.round((verifiedCapacityUsed / totalCapacity) * 100));

  const handleToggleSelect = (id: string) => {
    setSelectedForBatch(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id) 
        : [...prev, id]
    );
  };

  const handleApprove = (id: string) => {
    onUpdateCollectionStatus(
      id, 
      'verified', 
      '✅ Scale Approved: Physical weight matched and verified on center scales. Payout processed.',
      true
    );
  };

  const handleFlag = (id: string) => {
    onUpdateCollectionStatus(
      id, 
      'flagged', 
      '⚠️ Audit Flagged: Physical weight discrepancy or visual grade check failure at center scale gate.',
      false
    );
  };

  const handleCreateBatch = () => {
    if (selectedForBatch.length === 0) return;
    onCompileBatch(selectedForBatch);
    setSelectedForBatch([]);
    setBatchSuccess(true);
    setTimeout(() => {
      setBatchSuccess(false);
    }, 4000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      
      {/* Aggregator stats dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Info panel */}
        <div className="md:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono mb-2">
              HUB CONSOLE
            </span>
            <h2 className="text-2xl font-display font-black text-white uppercase tracking-wide">
              {currentUser.roleData.centerName || 'Eco-Sustain Hub'}
            </h2>
            <p className="text-xs text-charcoal-400 mt-1 max-w-md">
              Regional aggregator terminal for checking raw field logs, reconciling container volumes, and compiling audit-ready compliance credits.
            </p>
          </div>
          <div className="flex items-center gap-4 mt-6 border-t border-charcoal-700/60 pt-4 text-xs font-mono">
            <div>
              <span className="text-charcoal-400 uppercase">Aggregator Pincode:</span>
              <span className="text-white font-bold ml-1">{currentUser.pincode}</span>
            </div>
            <div className="text-charcoal-500">•</div>
            <div>
              <span className="text-charcoal-400 uppercase">Operator Status:</span>
              <span className="text-emerald-500 font-bold ml-1">ONLINE</span>
            </div>
          </div>
        </div>

        {/* Capacity meter */}
        <div className="md:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rust-500 font-mono uppercase tracking-wider">Storage Capacity Used</span>
            <span className="text-xs text-white font-mono font-bold">{verifiedCapacityUsed} / {totalCapacity} KG</span>
          </div>

          <div className="w-full h-4 bg-charcoal-900 border border-charcoal-700 rounded-full overflow-hidden p-0.5">
            <div 
              className="h-full bg-rust-500 rounded-full transition-all duration-500" 
              style={{ width: `${capacityPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-charcoal-400 uppercase">
            <span>0 KG</span>
            <span>{capacityPercent}% storage filled</span>
            <span>{totalCapacity} KG Limit</span>
          </div>
        </div>

      </div>

      {/* Main filter + verification interface */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 shadow-xl space-y-6">
        
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-charcoal-700/60 pb-5">
          <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
            <Layers className="w-5 h-5 text-rust-500" />
            Field Receipt Verifications
          </h3>

          <div className="flex flex-wrap gap-2.5">
            
            {/* Pincode Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value.replace(/\D/g, ''))}
                placeholder="Filter by pincode..."
                className="bg-charcoal-900 border border-charcoal-700 text-xs text-white rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:border-rust-500 w-44 font-mono"
              />
            </div>

            {/* Status Selector */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-charcoal-900 border border-charcoal-700 text-xs text-charcoal-200 rounded-xl py-2 px-3 focus:outline-none focus:border-rust-500 font-mono"
            >
              <option value="all">ALL STATUSES</option>
              <option value="pending">PENDING</option>
              <option value="verified">VERIFIED</option>
              <option value="flagged">FLAGGED</option>
            </select>

            {/* Waste Selector */}
            <select
              value={wasteFilter}
              onChange={(e) => setWasteFilter(e.target.value)}
              className="bg-charcoal-900 border border-charcoal-700 text-xs text-charcoal-200 rounded-xl py-2 px-3 focus:outline-none focus:border-rust-500 font-mono"
            >
              <option value="all">ALL MATERIAL</option>
              <option value="Plastic">PLASTIC</option>
              <option value="Paper">PAPER</option>
              <option value="Metal">METAL</option>
              <option value="E-waste">E-WASTE</option>
              <option value="Mixed">MIXED</option>
            </select>

          </div>
        </div>

        {/* Batch compilation status */}
        {batchSuccess && (
          <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 p-4 rounded-2xl text-xs flex items-center gap-3 animate-pulse">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <p className="font-bold uppercase tracking-wider">EPR Compliance Batch Released!</p>
              <p className="mt-0.5 text-charcoal-300">Selected logs bundled. These are now available as auditable EPR credits for Brands.</p>
            </div>
          </div>
        )}

        {/* Selected counts panel */}
        {selectedForBatch.length > 0 && (
          <div className="bg-charcoal-900 border-2 border-rust-500/30 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rust-950 border border-rust-500/30 text-rust-500 rounded-xl">
                <Package className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">EPR Aggregate Bundle Prepared</p>
                <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                  {selectedForBatch.length} verified logs selected for digital circular audit batch. Total: {
                    collections
                      .filter(c => selectedForBatch.includes(c.id))
                      .reduce((acc, curr) => acc + curr.weightKg, 0)
                  } KG.
                </p>
              </div>
            </div>
            <button
              onClick={handleCreateBatch}
              className="bg-rust-500 hover:bg-rust-400 text-white font-extrabold font-display uppercase tracking-wider text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-center"
            >
              Compile & Release EPR Batch
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Collections list Table/Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-14 h-14 bg-charcoal-900 border border-charcoal-700 rounded-2xl flex items-center justify-center mx-auto text-charcoal-500">
              <Database className="w-7 h-7" />
            </div>
            <p className="text-xs font-mono text-charcoal-400 uppercase">No filed log collections match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map(log => {
              const isSelected = selectedForBatch.includes(log.id);
              const isEligibleForBatch = log.status === 'verified' && !log.batchId;
              
              return (
                <div 
                  key={log.id}
                  className={`bg-charcoal-900 border-2 rounded-2xl p-4.5 space-y-4 transition-all relative overflow-hidden ${
                    isSelected 
                      ? 'border-rust-500 bg-rust-950/10' 
                      : log.status === 'flagged'
                        ? 'border-rose-950 hover:border-rose-500/20'
                        : log.status === 'verified'
                          ? 'border-emerald-950 hover:border-emerald-500/20'
                          : 'border-charcoal-700/80 hover:border-charcoal-600'
                  }`}
                >
                  {/* Selective Checkbox overlay for batching */}
                  {isEligibleForBatch && (
                    <button 
                      onClick={() => handleToggleSelect(log.id)}
                      className="absolute top-3.5 right-3.5 p-1 bg-charcoal-800 border border-charcoal-600 hover:border-rust-500 rounded-lg text-[9px] font-mono font-bold uppercase transition-all text-charcoal-300 cursor-pointer"
                    >
                      {isSelected ? '✓ SELECTED' : '+ ADD TO BATCH'}
                    </button>
                  )}

                  {log.batchId && (
                    <span className="absolute top-3.5 right-3.5 px-2 py-0.5 bg-rust-950 border border-rust-500/20 text-rust-500 text-[8px] font-mono rounded font-bold uppercase">
                      Batched: {log.batchId}
                    </span>
                  )}

                  {/* Photo + Detail box */}
                  <div className="flex gap-3 items-start">
                    <img 
                      src={log.photoDataUrl} 
                      alt="Compliance pile" 
                      className="w-16 h-16 object-cover rounded-xl border border-charcoal-700 shrink-0 bg-charcoal-800" 
                    />
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-black text-sm text-white uppercase">{log.wasteType} Collection</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-xs text-charcoal-300 font-mono mt-1 font-bold">
                        <span>{log.weightKg} KG</span>
                        <span className="text-charcoal-500">•</span>
                        <span>payout: ₹{log.payoutAmount.toFixed(2)}</span>
                      </div>

                      <p className="text-[10px] text-charcoal-400 mt-1.5 italic truncate">"{log.note}"</p>
                    </div>
                  </div>

                  {/* AI verification note stream */}
                  <div className={`p-2.5 rounded-xl border text-[10px] flex items-start gap-1.5 leading-normal font-mono ${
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

                  {/* Footer details + quick action bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-charcoal-700/60 pt-3 gap-2 text-[9px] font-mono">
                    <div className="text-charcoal-400 uppercase font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rust-500" />
                      <span>PIN: {log.pincode} • GPS: {log.lat ? `${log.lat.toFixed(3)}, ${log.lng?.toFixed(3)}` : 'N/A'}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {log.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => handleFlag(log.id)}
                            className="bg-charcoal-800 hover:bg-rose-900 border border-charcoal-700 hover:border-rose-600 px-2.5 py-1.5 rounded font-bold uppercase transition-all text-charcoal-300 hover:text-white cursor-pointer"
                          >
                            Flag Discrepancy
                          </button>
                          <button
                            onClick={() => handleApprove(log.id)}
                            className="bg-rust-500 hover:bg-rust-400 text-white border border-rust-500 px-3 py-1.5 rounded font-bold uppercase transition-all cursor-pointer shadow"
                          >
                            Scale Verify (Approve)
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded font-bold uppercase ${
                            log.status === 'verified' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                          }`}>
                            {log.status}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-charcoal-950 text-charcoal-400 font-bold">
                            {log.paid ? 'PAID OUT' : 'HOLD'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};
