import React, { useState } from 'react';
import { KabaadaiCollection, KabaadaiUser, KabaadaiBatch, KabaadaiCertificate, WasteType } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { 
  Award, 
  Check, 
  Download, 
  FileText, 
  Printer, 
  ShieldCheck, 
  Info,
  Calendar,
  Building,
  QrCode,
  ArrowUpRight,
  TrendingUp,
  FileSignature,
  FileCheck2,
  Trash2,
  AlertCircle
} from 'lucide-react';

interface EPRCertificatesTabProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
  batches: KabaadaiBatch[];
  onIssueCertificate: (brandId: string, batchIds: string[], wasteType: WasteType, totalWeightKg: number) => void;
  certificates: KabaadaiCertificate[];
  onFileCertificate: (certificateId: string) => void;
}

export const EPRCertificatesTab: React.FC<EPRCertificatesTabProps> = ({
  currentUser,
  collections,
  batches,
  onIssueCertificate,
  certificates,
  onFileCertificate
}) => {
  // Lock screen if not a Brand
  if (currentUser.role !== 'Brand') {
    return (
      <div className="w-full max-w-2xl mx-auto bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-xl" id="lock-certificates-tab">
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
          The <strong>EPR Certificates</strong> portal is restricted exclusively to certified registered corporate <strong>Brands</strong>. Your active profile is configured as <strong>{currentUser.role}</strong>.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal-900 border border-charcoal-700 rounded-xl text-xs font-mono text-rust-500 uppercase font-semibold">
          <Info className="w-4 h-4 text-rust-500 shrink-0" />
          <span>Switch profiles in the header to gain access</span>
        </div>
      </div>
    );
  }

  // Local state for selecting batches
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);
  const [activeCertificate, setActiveCertificate] = useState<KabaadaiCertificate | null>(null);
  const [certSuccess, setCertSuccess] = useState<boolean>(false);
  const [printSuccess, setPrintSuccess] = useState<string | null>(null);

  // Filter open batches
  const openBatches = batches.filter(b => b.status === 'open');
  const wasteTypes: WasteType[] = ['Plastic', 'Paper', 'Metal', 'E-waste', 'Mixed'];

  // Calculate statistics for the Brand
  const brandCerts = certificates.filter(c => c.brandId === currentUser.id);
  const totalTonnageCredited = brandCerts.reduce((acc, curr) => acc + curr.tonnageCredited, 0);
  const totalCostIncurred = brandCerts.reduce((acc, curr) => acc + curr.costToBrand, 0);
  const filedCertsCount = brandCerts.filter(c => c.filed).length;

  const handleToggleSelectBatch = (id: string) => {
    setSelectedBatches(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id) 
        : [...prev, id]
    );
  };

  const handleIssueEPRCertificate = (type: WasteType) => {
    // Collect selected batches of this type
    const batchesOfType = openBatches.filter(b => b.wasteType === type && selectedBatches.includes(b.id));
    if (batchesOfType.length === 0) return;

    const totalWeightKg = batchesOfType.reduce((acc, curr) => acc + curr.totalWeightKg, 0);
    const batchIds = batchesOfType.map(b => b.id);

    // Call upstream handler
    onIssueCertificate(currentUser.id, batchIds, type, totalWeightKg);

    // Clear local selections
    setSelectedBatches(prev => prev.filter(id => !batchIds.includes(id)));

    // Trigger visual success states
    setCertSuccess(true);
    setTimeout(() => {
      setCertSuccess(false);
    }, 4000);
  };

  const handleFileWithCPCB = (id: string) => {
    onFileCertificate(id);
  };

  const triggerMockPrint = (id: string) => {
    setPrintSuccess(id);
    setTimeout(() => {
      setPrintSuccess(null);
    }, 3000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10" id="epr-certificates-tab-node">
      
      {/* 1. BRAND STATS PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Brand details */}
        <div className="md:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono mb-2.5">
              BRAND CONSOLE
            </span>
            <h2 className="text-2xl font-display font-black text-white uppercase tracking-wide flex items-center gap-2">
              <Building className="w-6 h-6 text-rust-500" />
              {currentUser.roleData.companyName || 'Corporate Brand'}
            </h2>
            <p className="text-xs text-charcoal-400 mt-1">
              Industrial Sector: <strong>{currentUser.roleData.productCategory || 'Beauty / FMCG'}</strong> • Registered PIN Code: <strong>{currentUser.pincode}</strong>
            </p>
          </div>
          
          <div className="mt-6 border-t border-charcoal-700/60 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase font-semibold">EPR Compliance Registry:</span>
            <span className="bg-rust-950 text-rust-500 border border-rust-500/20 text-[9px] font-mono font-bold px-3 py-0.5 rounded uppercase">2026 Audit Ready</span>
          </div>
        </div>

        {/* Recycling Circular Credit overview */}
        <div className="md:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-rust-500 font-mono uppercase tracking-wider">Circular Credits Secured</span>
            <div className="flex items-baseline mt-2 gap-1.5">
              <span className="text-4xl font-display font-black text-white">{totalTonnageCredited.toFixed(3)}</span>
              <span className="text-xs text-charcoal-400 font-mono">TONNES</span>
            </div>
            <p className="text-[10px] text-charcoal-400 font-mono mt-1">TOTAL PROCESSOR TONNAGE CERTIFICATES RETIRED</p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 border-t border-charcoal-700/60 pt-3">
            <div>
              <p className="text-[9px] font-mono text-charcoal-400 uppercase">EPR Investment</p>
              <p className="text-xs font-mono font-bold text-white">₹{totalCostIncurred.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-mono text-charcoal-400 uppercase">Filed CPCB</p>
              <p className="text-xs font-mono font-bold text-emerald-500">{filedCertsCount} / {brandCerts.length}</p>
            </div>
          </div>
        </div>

      </div>

      {/* NOTIFICATION FEEDBACK */}
      {certSuccess && (
        <div className="bg-emerald-950/40 border-2 border-emerald-500/40 text-emerald-400 p-5 rounded-2xl text-xs flex items-center gap-3 animate-pulse">
          <Check className="w-6 h-6 text-emerald-500 shrink-0" />
          <div>
            <p className="font-bold uppercase tracking-wider">EPR Certificate Issued Successfully!</p>
            <p className="mt-0.5 text-charcoal-300">Selected material batches are now retired under circular accounting regulations. File below with CPCB.</p>
          </div>
        </div>
      )}

      {/* 2. OPEN BATCHES LISTING AND ISSUANCE */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6">
        <div className="border-b border-charcoal-700/60 pb-4">
          <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-rust-500" />
            Select Open Batches to Retire & Issue Certificate
          </h3>
          <p className="text-xs text-charcoal-400 mt-0.5">Select one or more regional open material batches of the same category to generate official EPR compliance certificates.</p>
        </div>

        {openBatches.length === 0 ? (
          <div className="text-center py-12 space-y-3 bg-charcoal-900/30 border border-charcoal-700/50 rounded-2xl">
            <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-charcoal-600">
              <QrCode className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-charcoal-500 uppercase">No open material batches currently available for certification.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {wasteTypes.map(type => {
              const openOfType = openBatches.filter(b => b.wasteType === type);
              if (openOfType.length === 0) return null;

              // Compute selections for this specific waste type
              const selectedOfType = openOfType.filter(b => selectedBatches.includes(b.id));
              const selectedCount = selectedOfType.length;
              const totalWeightSelected = selectedOfType.reduce((acc, curr) => acc + curr.totalWeightKg, 0);
              const tonnageSecured = totalWeightSelected / 1000;
              const currentCost = totalWeightSelected * 6;

              return (
                <div key={type} className="bg-charcoal-900 border border-charcoal-700 rounded-2xl p-5 space-y-4">
                  {/* Category Header */}
                  <div className="flex items-center justify-between border-b border-charcoal-800 pb-3">
                    <span className="text-xs font-black text-white uppercase tracking-wider font-display bg-rust-950 border border-rust-500/20 px-2.5 py-1 rounded">
                      {type} Category Batches
                    </span>
                    {selectedCount > 0 && (
                      <span className="text-[10px] font-mono text-rust-400 font-bold">
                        {selectedCount} Selected • {tonnageSecured.toFixed(3)} Tonnes (₹{currentCost.toLocaleString()})
                      </span>
                    )}
                  </div>

                  {/* Batches cards list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {openOfType.map(batch => {
                      const isSelected = selectedBatches.includes(batch.id);
                      return (
                        <button
                          key={batch.id}
                          onClick={() => handleToggleSelectBatch(batch.id)}
                          className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected 
                              ? 'bg-rust-950/20 border-rust-500' 
                              : 'bg-charcoal-800 hover:bg-charcoal-800/80 border-charcoal-750 text-charcoal-300'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`w-5 h-5 rounded border flex items-center justify-center text-xs shrink-0 ${
                              isSelected ? 'bg-rust-500 border-rust-500 text-white font-bold' : 'border-charcoal-600 bg-charcoal-950'
                            }`}>
                              {isSelected && '✓'}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-rust-500 font-bold">{batch.id}</p>
                              <p className="text-sm font-black text-white mt-0.5">{(batch.totalWeightKg / 1000).toFixed(3)} Tonnes</p>
                              <p className="text-[9px] text-charcoal-500 mt-1">Compiled on: {new Date(batch.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <span className="text-[8px] font-mono bg-charcoal-900 border border-charcoal-750 text-charcoal-400 py-1 px-1.5 rounded uppercase font-bold shrink-0">
                            OPEN BATCH
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions summary line */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 border-t border-charcoal-800/40 gap-3">
                    <p className="text-[10px] font-mono text-charcoal-400">1 Tonne credit processed = ₹6,000 regulatory processing cost rate (₹6/kilo).</p>
                    <button
                      onClick={() => handleIssueEPRCertificate(type)}
                      disabled={selectedCount === 0}
                      className={`font-black font-display text-xs uppercase tracking-wider py-3 px-5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                        selectedCount === 0 
                          ? 'bg-charcoal-800 text-charcoal-600 border border-charcoal-700/80 cursor-not-allowed' 
                          : 'bg-rust-500 hover:bg-rust-400 text-white shadow-lg'
                      }`}
                    >
                      <FileSignature className="w-4 h-4" />
                      <span>Issue {type} EPR Certificate</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. PRINTED EPR COMPLIANCE CERTIFICATES LEDGER */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-6">
        <div className="border-b border-charcoal-700/60 pb-4">
          <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-rust-500" />
            Issued EPR Compliance Certificates & CPCB Filing
          </h3>
          <p className="text-xs text-charcoal-400 mt-0.5">Chronological record of corporate EPR certificates. File each certificate with the Central Pollution Control Board (CPCB).</p>
        </div>

        {printSuccess && (
          <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 justify-center animate-pulse">
            <Check className="w-4 h-4 text-emerald-500" />
            <span>Printed and exported PDF document payload for certificate <strong>{printSuccess}</strong> successfully!</span>
          </div>
        )}

        {brandCerts.length === 0 ? (
          <div className="text-center py-12 space-y-3 bg-charcoal-900/10 border border-dashed border-charcoal-700 rounded-2xl">
            <div className="w-12 h-12 bg-charcoal-900 border border-charcoal-700 rounded-xl flex items-center justify-center mx-auto text-charcoal-600">
              <FileSignature className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono text-charcoal-500 uppercase">No circular compliance certificates issued yet.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {brandCerts.map(cert => (
              <div 
                key={cert.id} 
                className="bg-charcoal-900 border-2 border-charcoal-750 rounded-2xl p-6 relative overflow-hidden space-y-6"
              >
                {/* Visual stamp backdrop */}
                <div className="absolute inset-0 bg-[radial-gradient(#cf5c36_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] pointer-events-none" />

                {/* Certificate Stamp Code */}
                <div className="absolute top-6 right-6 border-2 border-rust-500/20 text-rust-500/80 p-2.5 rounded-xl flex flex-col items-center justify-center font-mono scale-90 sm:scale-100 bg-charcoal-900">
                  <QrCode className="w-8 h-8 text-rust-500/60" />
                  <span className="text-[7px] font-bold mt-1 tracking-widest uppercase">EPR LEDGER</span>
                  <span className="text-[6px]">{cert.id}</span>
                </div>

                {/* Main Identity Info */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <RivetedBinIcon className="w-8 h-8" />
                    <h4 className="font-display font-extrabold text-lg text-white uppercase tracking-wider">EPR DISCHARGE PROTOCOL</h4>
                  </div>
                  <p className="text-[9px] text-rust-500 font-mono tracking-widest font-extrabold uppercase">OFFICIAL REGULATORY CIRCULAR COMPLIANCE PROOF</p>
                </div>

                {/* Core Certificate Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-b border-charcoal-850 py-4.5 text-xs font-mono">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-charcoal-400 uppercase font-semibold block">Regulatory Authority</span>
                    <p className="text-white font-bold">CPCB REGISTERED LEDGER</p>
                    <p className="text-[9px] text-charcoal-500">CODE: {cert.certificateCode}</p>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-charcoal-400 uppercase font-semibold block">Tonnage Certified & Retired</span>
                    <p className="text-white font-bold text-sm text-rust-500">{cert.tonnageCredited.toFixed(3)} METRIC TONNES</p>
                    <p className="text-[9px] text-charcoal-500">MATERIAL: {cert.wasteType.toUpperCase()}</p>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-charcoal-400 uppercase font-semibold block">Audit Cost Discharged</span>
                    <p className="text-white font-bold">₹{cert.costToBrand.toLocaleString()}</p>
                    <p className="text-[9px] text-charcoal-500">PAID TO FIELD AGGREGATORS</p>
                  </div>
                </div>

                {/* Filing controls & signature footer */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                  <div className="space-y-1">
                    <p className="text-[8px] font-mono text-charcoal-500 uppercase font-bold">Cryptographic Block Stamp:</p>
                    <p className="text-white bg-charcoal-850 px-2.5 py-1 rounded border border-charcoal-800 text-[9px] font-mono select-all font-bold">
                      SHA256_SEC_SIG_{cert.id}_{cert.brandId.toUpperCase()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 self-stretch sm:self-auto justify-end">
                    <button
                      onClick={() => triggerMockPrint(cert.id)}
                      className="p-2.5 bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-700 hover:border-charcoal-500 rounded-xl text-charcoal-300 transition-all cursor-pointer"
                      title="Download PDF Archive"
                    >
                      <Printer className="w-4 h-4" />
                    </button>

                    {cert.filed ? (
                      <div className="bg-emerald-950 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1.5 uppercase shadow-sm">
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>FILED WITH CPCB REGISTRY</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleFileWithCPCB(cert.id)}
                        className="bg-rust-500 hover:bg-rust-400 text-white font-extrabold font-display text-[10px] uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow"
                      >
                        <FileText className="w-4 h-4" />
                        File with CPCB
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
