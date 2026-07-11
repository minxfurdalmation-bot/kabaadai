import React, { useState } from 'react';
import { KabaadaiCollection, KabaadaiUser, KabaadaiBatch, WasteType } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { 
  Check, 
  X, 
  Clock, 
  MapPin, 
  Database,
  Package,
  Info,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Scale,
  FileSpreadsheet,
  AlertTriangle,
  FolderPlus
} from 'lucide-react';

interface VerifyAggregateTabProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
  batches: KabaadaiBatch[];
  onUpdateCollectionStatus: (id: string, status: 'verified' | 'flagged' | 'rejected', aiNotes?: string, paid?: boolean) => void;
  onCompileBatch: (aggregatorId: string, collectionIds: string[], wasteType: WasteType, totalWeightKg: number) => void;
}

export const VerifyAggregateTab: React.FC<VerifyAggregateTabProps> = ({
  currentUser,
  collections,
  batches,
  onUpdateCollectionStatus,
  onCompileBatch
}) => {
  // Lock screen if not an Aggregator
  if (currentUser.role !== 'Aggregator') {
    return (
      <div className="w-full max-w-2xl mx-auto bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-xl" id="lock-verify-tab">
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

  // Local state for active rejection dialogs/choices
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  
  // Selection state for creating batches, grouped by wasteType
  const [selectedForBatch, setSelectedForBatch] = useState<string[]>([]);
  const [batchSuccess, setBatchSuccess] = useState<boolean>(false);
  const [latestBatchId, setLatestBatchId] = useState<string>('');

  // 1. Filter pending entries from kabaadai_collections matching aggregator's own pincode
  const pendingCollections = collections.filter(
    col => col.status === 'pending' && col.pincode === currentUser.pincode
  );

  // Group pending collections by waste type
  const wasteTypes: WasteType[] = ['Plastic', 'Paper', 'Metal', 'E-waste', 'Mixed'];
  
  // 2. Filter verified unbatched entries matching aggregator's pincode
  const verifiedUnbatchedCollections = collections.filter(
    col => col.status === 'verified' && !col.batchId && col.pincode === currentUser.pincode
  );

  // Capacity metrics
  const hubPincode = currentUser.pincode;
  const totalVerifiedInHub = collections
    .filter(c => c.status === 'verified' && c.pincode === hubPincode)
    .reduce((acc, curr) => acc + curr.weightKg, 0);

  const totalCapacity = currentUser.roleData.dailyCapacity || 2500;
  const capacityPercent = Math.min(100, Math.round((totalVerifiedInHub / totalCapacity) * 100));

  // Handler for approvals
  const handleApprove = (id: string) => {
    onUpdateCollectionStatus(
      id,
      'verified',
      '✅ Scale Approved: Physical weight matched and verified on center scales. Payout released.',
      true
    );
  };

  // Predefined rejection reasons for rapid, low-literacy, tap-based flow
  const REJECTION_REASONS = [
    { text: 'Wet / Moisture > 10%', icon: '💧' },
    { text: 'Contaminants Pile', icon: '🚯' },
    { text: 'Weight Mismatch', icon: '⚖️' }
  ];

  const handleReject = (id: string, reason: string) => {
    onUpdateCollectionStatus(
      id,
      'rejected',
      `❌ Rejected by Aggregator: ${reason}`,
      false
    );
    setRejectingId(null);
  };

  // Toggle collection selection for batch compiling
  const handleToggleSelectForBatch = (id: string) => {
    setSelectedForBatch(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id) 
        : [...prev, id]
    );
  };

  // Create batch for a specific waste type
  const handleCreateBatchForType = (type: WasteType) => {
    // Gather all selected IDs that match this waste type
    const eligibleIds = verifiedUnbatchedCollections
      .filter(col => col.wasteType === type && selectedForBatch.includes(col.id))
      .map(col => col.id);

    if (eligibleIds.length === 0) return;

    const totalWeight = collections
      .filter(col => eligibleIds.includes(col.id))
      .reduce((acc, curr) => acc + curr.weightKg, 0);

    onCompileBatch(currentUser.id, eligibleIds, type, totalWeight);
    
    // Clear selections for this type
    setSelectedForBatch(prev => prev.filter(id => !eligibleIds.includes(id)));
    
    setLatestBatchId('BATCH-' + Math.floor(Math.random() * 90000 + 10000));
    setBatchSuccess(true);
    setTimeout(() => {
      setBatchSuccess(false);
    }, 4000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8" id="verify-aggregate-tab-node">
      
      {/* 1. HUB STATUS HEADERS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Info panel */}
        <div className="md:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono mb-2.5">
              HUB CONSOLE
            </span>
            <h2 className="text-2xl font-display font-black text-white uppercase tracking-wide">
              {currentUser.roleData.centerName || 'Eco-Sustain Hub'}
            </h2>
            <p className="text-xs text-charcoal-400 mt-1 max-w-md leading-relaxed">
              Operator portal for validating raw picker collections, processing micro-payouts, and assembling secure materials compliance batches.
            </p>
          </div>
          <div className="flex items-center gap-4 mt-6 border-t border-charcoal-700/60 pt-4 text-[10px] font-mono">
            <div>
              <span className="text-charcoal-400 uppercase">Hub Pincode:</span>
              <span className="text-white font-bold ml-1">{currentUser.pincode}</span>
            </div>
            <div className="text-charcoal-500">•</div>
            <div>
              <span className="text-charcoal-400 uppercase">Status:</span>
              <span className="text-emerald-500 font-bold ml-1">ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Capacity meter */}
        <div className="md:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rust-500 font-mono uppercase tracking-wider">Processed Today</span>
            <span className="text-xs text-white font-mono font-bold">{totalVerifiedInHub} / {totalCapacity} KG</span>
          </div>

          <div className="w-full h-4 bg-charcoal-900 border border-charcoal-700 rounded-full overflow-hidden p-0.5">
            <div 
              className="h-full bg-rust-500 rounded-full transition-all duration-500" 
              style={{ width: `${capacityPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-charcoal-400 uppercase">
            <span>0 KG</span>
            <span>{capacityPercent}% capacity filled</span>
            <span>{totalCapacity} KG Target</span>
          </div>
        </div>

      </div>

      {/* SUCCESS NOTIFICATION */}
      {batchSuccess && (
        <div className="bg-emerald-950/40 border-2 border-emerald-500/40 text-emerald-400 p-5 rounded-2xl text-xs flex items-center gap-3 animate-pulse">
          <Check className="w-6 h-6 text-emerald-500 shrink-0" />
          <div>
            <p className="font-bold uppercase tracking-wider">Circular Materials Batch Released!</p>
            <p className="mt-0.5 text-charcoal-300">Verified inventory has been compiled into a secure compliance asset ready for Brands to acquire.</p>
          </div>
        </div>
      )}

      {/* 2. PENDING COLLECTIONS GROUPED BY WASTE TYPE */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6">
        <div className="border-b border-charcoal-700/60 pb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-rust-500" />
              Incoming Field Submissions
            </h3>
            <p className="text-xs text-charcoal-400 mt-0.5">Approve or Reject pending logs from pickers in pincode <strong>{currentUser.pincode}</strong>.</p>
          </div>
          <span className="bg-charcoal-900 border border-charcoal-700 text-charcoal-300 px-3 py-1 rounded-xl text-xs font-mono font-bold">
            {pendingCollections.length} Awaiting
          </span>
        </div>

        {pendingCollections.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-charcoal-500">
              <Scale className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-charcoal-400 uppercase">All regional collections verified. Excellent work!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {wasteTypes.map(type => {
              const pendingOfType = pendingCollections.filter(c => c.wasteType === type);
              if (pendingOfType.length === 0) return null;

              return (
                <div key={type} className="space-y-4">
                  {/* Material Group Subheader */}
                  <div className="flex items-center gap-2 px-3 py-1 bg-charcoal-900 border-l-4 border-rust-500 rounded-r-lg w-fit">
                    <span className="text-xs font-black text-white uppercase tracking-wider font-display">{type}</span>
                    <span className="text-[10px] font-mono text-rust-400">({pendingOfType.length} pending)</span>
                  </div>

                  {/* Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingOfType.map(log => (
                      <div 
                        key={log.id} 
                        className="bg-charcoal-900 border border-charcoal-700/80 rounded-2xl p-4 flex flex-col justify-between space-y-4"
                      >
                        <div className="flex gap-3 items-start">
                          <img 
                            src={log.photoDataUrl} 
                            alt={type} 
                            className="w-16 h-16 object-cover rounded-xl border border-charcoal-700 shrink-0 bg-charcoal-800" 
                          />
                          <div className="min-w-0 flex-grow">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono text-rust-500 font-bold">LOG #{log.id.substring(4, 9)}</span>
                              <span className="text-[8px] font-mono text-charcoal-400">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-base font-black text-white mt-0.5">{log.weightKg} KG</p>
                            <p className="text-[10px] text-charcoal-400 truncate mt-1">"{log.note || 'No notes attached'}"</p>
                          </div>
                        </div>

                        {/* Speech note warning/AI notes */}
                        <div className="bg-charcoal-800/60 border border-charcoal-700/60 rounded-xl p-2.5 text-[10px] font-mono flex items-start gap-1.5 text-amber-400 leading-snug">
                          <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span>{log.aiNotes || 'Awaiting manual scale validation check'}</span>
                        </div>

                        {/* Action buttons or rejection reasons */}
                        <div className="border-t border-charcoal-700/40 pt-3 flex flex-col gap-2">
                          {rejectingId === log.id ? (
                            <div className="space-y-2">
                              <p className="text-[9px] font-mono text-rose-400 uppercase font-bold tracking-wider">Select Rejection Reason:</p>
                              <div className="grid grid-cols-3 gap-1.5">
                                {REJECTION_REASONS.map(reason => (
                                  <button
                                    key={reason.text}
                                    onClick={() => handleReject(log.id, reason.text)}
                                    className="bg-rose-950/20 hover:bg-rose-900 border border-rose-500/30 hover:border-rose-500 py-1.5 px-1 rounded-lg text-[9px] text-white font-bold transition-all cursor-pointer flex flex-col items-center justify-center gap-1 text-center"
                                  >
                                    <span>{reason.icon}</span>
                                    <span className="truncate w-full">{reason.text}</span>
                                  </button>
                                ))}
                              </div>
                              <button 
                                onClick={() => setRejectingId(null)}
                                className="w-full text-center text-[9px] font-mono uppercase font-bold text-charcoal-400 hover:text-white pt-1"
                              >
                                Cancel Rejection
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-1.5 text-[9px] font-mono text-charcoal-400">
                                <MapPin className="w-3.5 h-3.5 text-rust-500 shrink-0" />
                                <span className="truncate">GPS Captured</span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {/* REJECT BUTTON: Icon Only */}
                                <button
                                  onClick={() => setRejectingId(log.id)}
                                  className="w-10 h-10 rounded-full bg-rose-950/30 border border-rose-500/40 text-rose-400 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-md"
                                  title="Reject Submission"
                                >
                                  <X className="w-5 h-5 stroke-[2.5]" />
                                </button>

                                {/* APPROVE BUTTON: Icon Only */}
                                <button
                                  onClick={() => handleApprove(log.id)}
                                  className="w-12 h-12 rounded-full bg-emerald-950/40 border-2 border-emerald-500 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center cursor-pointer shadow-lg"
                                  title="Approve Weight & Pay"
                                >
                                  <Check className="w-6 h-6 stroke-[3]" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. BATCH COMPILATION INTERFACE BY WASTE TYPE */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6">
        <div className="border-b border-charcoal-700/60 pb-4">
          <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-rust-500" />
            Compile EPR Compliance Batches
          </h3>
          <p className="text-xs text-charcoal-400 mt-0.5">Select verified material items of the same type to package them into closed compliance batches.</p>
        </div>

        {verifiedUnbatchedCollections.length === 0 ? (
          <div className="text-center py-12 space-y-3 bg-charcoal-900/30 border border-charcoal-700/50 rounded-2xl">
            <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-charcoal-600">
              <Package className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-charcoal-500 uppercase">No unbatched verified collections in hub storage.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {wasteTypes.map(type => {
              const unbatchedOfType = verifiedUnbatchedCollections.filter(c => c.wasteType === type);
              if (unbatchedOfType.length === 0) return null;

              // Calculate selected totals for this specific material type
              const selectedOfType = unbatchedOfType.filter(c => selectedForBatch.includes(c.id));
              const selectedCount = selectedOfType.length;
              const selectedWeight = selectedOfType.reduce((acc, curr) => acc + curr.weightKg, 0);

              return (
                <div key={type} className="bg-charcoal-900 border border-charcoal-700 rounded-2xl p-5 space-y-4">
                  {/* Material Header */}
                  <div className="flex items-center justify-between border-b border-charcoal-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white uppercase tracking-wider font-display bg-rust-950 border border-rust-500/20 px-2.5 py-1 rounded">{type} Inventory</span>
                      <span className="text-[10px] font-mono text-charcoal-400">({unbatchedOfType.length} available)</span>
                    </div>
                    {selectedCount > 0 && (
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        {selectedCount} Selected • {selectedWeight} KG
                      </span>
                    )}
                  </div>

                  {/* Horizontal visual slider of collections */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {unbatchedOfType.map(log => {
                      const isSelected = selectedForBatch.includes(log.id);
                      return (
                        <button
                          key={log.id}
                          onClick={() => handleToggleSelectForBatch(log.id)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected 
                              ? 'bg-rust-950/20 border-rust-500' 
                              : 'bg-charcoal-800 hover:bg-charcoal-800/80 border-charcoal-700 text-charcoal-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center text-[10px] shrink-0 ${
                              isSelected ? 'bg-rust-500 border-rust-500 text-white font-bold' : 'border-charcoal-500 bg-charcoal-900'
                            }`}>
                              {isSelected && '✓'}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white uppercase">{log.weightKg} KG</p>
                              <p className="text-[8px] font-mono text-charcoal-400 truncate">ID: {log.id.substring(4, 9)} • PIN: {log.pincode}</p>
                            </div>
                          </div>
                          <span className="text-[8px] font-mono bg-charcoal-900 px-1.5 py-0.5 rounded text-charcoal-500">VERIFIED</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action row */}
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-[10px] font-mono text-charcoal-400">Select entries to create circular audit compliant bundles.</p>
                    <button
                      onClick={() => handleCreateBatchForType(type)}
                      disabled={selectedCount === 0}
                      className={`font-black font-display text-[10px] uppercase tracking-wider py-2.5 px-4 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedCount === 0 
                          ? 'bg-charcoal-800 text-charcoal-600 border border-charcoal-700/80 cursor-not-allowed' 
                          : 'bg-rust-500 hover:bg-rust-400 text-white font-black'
                      }`}
                    >
                      <span>Create {type} Batch</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. HISTORIC COMPILED BATCHES HISTORY LEDGER */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base">Hub Compilation History</h3>
        <p className="text-xs text-charcoal-400">Ledger registry of certified circular compliance batches assembled at this node.</p>

        {batches.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-charcoal-500">
            NO COMPILED BATCHES IN SYSTEM LEDGER YET.
          </div>
        ) : (
          <div className="space-y-3 mt-4">
            {batches.map(batch => (
              <div 
                key={batch.id} 
                className="bg-charcoal-900 border border-charcoal-700/80 rounded-xl p-3.5 flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-charcoal-850 border border-charcoal-700 flex items-center justify-center text-rust-500 font-bold font-display uppercase text-[10px]">
                    {batch.wasteType.substring(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white uppercase">{batch.id}</p>
                      <span className={`text-[8px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        batch.status === 'open' ? 'bg-rust-950 text-rust-500 border border-rust-500/20' : 'bg-charcoal-800 text-charcoal-400'
                      }`}>
                        {batch.status}
                      </span>
                    </div>
                    <p className="text-[9px] text-charcoal-500 mt-0.5">{batch.collectionIds.length} sub-collections included</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-rust-500">{batch.totalWeightKg} KG</p>
                  <p className="text-[8px] text-charcoal-500">DATE: {new Date(batch.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
