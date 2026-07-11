import React, { useState } from 'react';
import { KabaadaiCollection, KabaadaiUser } from '../types';
import { RivetedBinIcon } from './RivetedBinIcon';
import { 
  Award, 
  CheckCircle, 
  Download, 
  FileText, 
  Search, 
  Printer, 
  ShieldCheck, 
  Info,
  Calendar,
  Building,
  QrCode
} from 'lucide-react';

interface EPRCertificatesTabProps {
  currentUser: KabaadaiUser;
  collections: KabaadaiCollection[];
}

export const EPRCertificatesTab: React.FC<EPRCertificatesTabProps> = ({
  currentUser,
  collections
}) => {
  // Lock screen if not a Brand
  if (currentUser.role !== 'Brand') {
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
          The <strong>EPR Certificates</strong> portal is restricted exclusively to certified registered corporate <strong>Brands</strong>. Your active profile is configured as <strong>{currentUser.role}</strong>.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal-900 border border-charcoal-700 rounded-xl text-xs font-mono text-rust-500 uppercase font-semibold">
          <Info className="w-4 h-4 text-rust-500 shrink-0" />
          <span>Switch profiles in the header to gain access</span>
        </div>
      </div>
    );
  }

  // Active state for rendering generated certificate
  const [activeCertificate, setActiveCertificate] = useState<any | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  // Group verified data for EPR metrics
  const verifiedLogs = collections.filter(c => c.status === 'verified');
  const materialSums = verifiedLogs.reduce((acc, curr) => {
    acc[curr.wasteType] = (acc[curr.wasteType] || 0) + curr.weightKg;
    return acc;
  }, {} as Record<string, number>);

  const totalVerifiedWeight = verifiedLogs.reduce((acc, curr) => acc + curr.weightKg, 0);

  const handleGenerateCertificate = () => {
    // Generate a random high-fidelity document structure
    const cert = {
      docId: 'EPR-' + currentUser.pincode + '-' + Math.floor(Math.random() * 90000 + 10000),
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
      cycle: '2026 AUDIT CYCLE',
      brandName: currentUser.roleData.companyName || 'PureBeauty Global',
      brandSector: currentUser.roleData.productCategory || 'Beauty / Cosmetics',
      pincode: currentUser.pincode,
      totalWeight: totalVerifiedWeight,
      breakdown: { ...materialSums },
      digitalSignature: 'SIG_MD5_' + Math.floor(Math.random() * 9000000000 + 1000000000).toString(16).toUpperCase(),
    };
    setActiveCertificate(cert);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleDownloadPdf = () => {
    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
    }, 3000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10">
      
      {/* Brand dashboard view */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Brand details */}
        <div className="md:col-span-7 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono mb-2">
              BRAND PORT
            </span>
            <h2 className="text-2xl font-display font-black text-white uppercase tracking-wide flex items-center gap-2">
              <Building className="w-6 h-6 text-rust-500" />
              {currentUser.roleData.companyName || 'Corporate Brand'}
            </h2>
            <p className="text-xs text-charcoal-400 mt-1">
              Sector focus: <strong>{currentUser.roleData.productCategory || 'Plastic Circularity'}</strong> • Registered area pin: <strong>{currentUser.pincode}</strong>
            </p>
          </div>
          
          <div className="mt-6 border-t border-charcoal-700/60 pt-4 flex items-center justify-between">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase font-semibold">Compliance Audit Ledger:</span>
            <span className="bg-rust-950 text-rust-500 border border-rust-500/30 text-[9px] font-mono font-bold px-3 py-0.5 rounded uppercase">2026 Circular cycle active</span>
          </div>
        </div>

        {/* Recycling Circular Credit overview */}
        <div className="md:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-rust-500 font-mono uppercase tracking-wider">Verified Circular Recycling Pool</span>
            <div className="flex items-baseline mt-2 gap-1">
              <span className="text-4xl font-display font-black text-white">{totalVerifiedWeight}</span>
              <span className="text-xs text-charcoal-400 font-mono">KG RECYCLED</span>
            </div>
            <p className="text-[10px] text-charcoal-400 font-mono mt-1">TOTAL VERIFIED AUDIT-READY CREDITS IN REGION</p>
          </div>
          
          <button
            onClick={handleGenerateCertificate}
            disabled={totalVerifiedWeight === 0}
            className={`w-full font-bold font-display uppercase tracking-wider text-xs py-3 rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer mt-4 ${
              totalVerifiedWeight === 0 
                ? 'bg-charcoal-900 border border-charcoal-700 text-charcoal-600 cursor-not-allowed' 
                : 'bg-rust-500 hover:bg-rust-400 text-white shadow'
            }`}
          >
            <FileText className="w-4 h-4" />
            Compile EPR Compliance Proof
          </button>
        </div>

      </div>

      {/* Materials breakdown bento stream */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {['Plastic', 'Paper', 'Metal', 'E-waste', 'Mixed'].map(material => {
          const weight = materialSums[material] || 0;
          return (
            <div key={material} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-4 text-center space-y-1.5">
              <span className="text-[10px] text-charcoal-400 font-mono uppercase font-bold tracking-wider">{material}</span>
              <p className="text-xl font-display font-black text-white">{weight} <span className="text-[10px] font-normal text-charcoal-400">KG</span></p>
              <div className="w-1.5 h-1.5 rounded-full bg-rust-500 mx-auto" />
            </div>
          );
        })}
      </div>

      {/* HIGH FIDELITY EPR CERTIFICATE COMPILER (ONLY IF GENERATED) */}
      {activeCertificate && (
        <div className="bg-charcoal-800 border-2 border-rust-500 rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 relative overflow-hidden transition-all duration-300">
          
          {/* Decorative Security Border Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#cf5c36_1px,transparent_1px)] [background-size:16px_16px] opacity-5 pointer-events-none" />
          
          {/* Actions toolbar */}
          <div className="flex justify-between items-center border-b border-charcoal-700/60 pb-5">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-white font-mono uppercase tracking-wider font-bold">CIRCULAR LEDGER SEAL SECURED</span>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleDownloadPdf}
                className="bg-charcoal-900 hover:bg-charcoal-700 border border-charcoal-600 px-4 py-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print Certificate
              </button>
              <button 
                onClick={handleDownloadPdf}
                className="bg-rust-500 hover:bg-rust-400 text-white px-4 py-2 rounded-xl text-xs font-extrabold font-display uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5 shadow"
              >
                <Download className="w-4 h-4" />
                Download PDF Ledger
              </button>
            </div>
          </div>

          {downloadSuccess && (
            <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 p-4 rounded-xl text-xs flex items-center gap-3 justify-center text-center animate-pulse">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              <p className="font-bold uppercase tracking-wider">EPR_Compliance_Certificate_{activeCertificate.docId}.pdf saved successfully!</p>
            </div>
          )}

          {/* PHYSICAL CERTIFICATE CONTAINER */}
          <div className="bg-charcoal-900 border-4 border-double border-charcoal-700 rounded-2xl p-6 md:p-8 space-y-6 text-charcoal-100 relative">
            
            {/* Stamp Logo */}
            <div className="absolute top-8 right-8 border-2 border-rust-500/30 text-rust-500 p-3 rounded-2xl flex flex-col items-center justify-center font-mono opacity-85 scale-90 sm:scale-100">
              <QrCode className="w-10 h-10 text-rust-500" />
              <span className="text-[8px] font-bold mt-1 tracking-widest uppercase">LEDGER BLOCK</span>
              <span className="text-[6px]">{activeCertificate.docId}</span>
            </div>

            {/* Header Title */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <RivetedBinIcon className="w-10 h-10" />
                <h4 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">KABAADAI EPR COMPLIANCE LEDGER</h4>
              </div>
              <p className="text-[10px] text-rust-500 font-mono tracking-widest font-extrabold uppercase">STATE OF THE ART INDUSTRIAL RECYCLING PROOF</p>
            </div>

            {/* Substantive Text */}
            <div className="space-y-4 border-t border-b border-charcoal-700/60 py-6 text-xs leading-relaxed md:text-sm">
              <p>
                This document certifies that corporate Brand partner <strong>{activeCertificate.brandName}</strong> ({activeCertificate.brandSector}) has officially secured and retired verified circular materials compliance credits under Pincode Jurisdiction <strong>{activeCertificate.pincode}</strong>.
              </p>
              
              <p>
                A total of <strong>{activeCertificate.totalWeight} kilograms</strong> of raw sorted post-consumer wastes were recovered by certified field <strong>Pickers</strong>, physical scales verified by regional <strong>Aggregators</strong>, and committed onto the blockchain ledger logs:
              </p>

              {/* Material Breakdown Table */}
              <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden mt-4">
                <table className="w-full text-left border-collapse font-mono text-[11px] uppercase">
                  <thead>
                    <tr className="bg-charcoal-900 text-rust-500 border-b border-charcoal-700 font-bold">
                      <th className="p-3">Material Category</th>
                      <th className="p-3 text-right">Audit Status</th>
                      <th className="p-3 text-right">Total Weight Retired</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-700">
                    {Object.keys(activeCertificate.breakdown).map(mat => {
                      const weight = activeCertificate.breakdown[mat];
                      if (!weight) return null;
                      return (
                        <tr key={mat} className="hover:bg-charcoal-900/40 text-charcoal-200">
                          <td className="p-3 font-semibold">{mat} Circular Scrap</td>
                          <td className="p-3 text-right text-emerald-500 font-bold">✓ VERIFIED</td>
                          <td className="p-3 text-right text-white font-bold">{weight} KG</td>
                        </tr>
                      );
                    })}
                    <tr className="bg-charcoal-900 text-white font-bold border-t border-charcoal-700">
                      <td className="p-3 text-rust-500 font-bold">COMBINED COMPLIANCE TOTAL</td>
                      <td className="p-3"></td>
                      <td className="p-3 text-right text-rust-500 text-sm font-extrabold">{activeCertificate.totalWeight} KG</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cryptographic block signature */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-[9px] font-mono uppercase">
              <div className="space-y-1">
                <p className="text-charcoal-400 font-bold">Kabaadai Authority Code:</p>
                <p className="text-white bg-charcoal-800 px-3 py-1.5 rounded border border-charcoal-700 select-all font-bold">{activeCertificate.digitalSignature}</p>
              </div>

              <div className="text-left sm:text-right space-y-1 shrink-0">
                <p className="text-charcoal-400 font-bold">Security Certification Stamp:</p>
                <div className="flex items-center gap-1.5 text-emerald-500 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>COMPLIANCE AUTHENTICATED</span>
                </div>
                <p className="text-[8px] text-charcoal-500 font-bold mt-0.5">ISSUED ON: {activeCertificate.date}</p>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Audit reports stream logs */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-extrabold text-white uppercase tracking-wider text-base">Circularity Audit Stream</h3>
        <p className="text-xs text-charcoal-400">Chronological history of verified material receipts ledger retired for EPR compliance.</p>
        
        <div className="space-y-3 mt-4">
          {verifiedLogs.length === 0 ? (
            <div className="text-center py-8 text-xs font-mono text-charcoal-500">
              NO VERIFIED CREDITS LOGS RETIRED YET. APPROVE RECEIPTS IN THE AGGREGATOR PANEL.
            </div>
          ) : (
            verifiedLogs.map(log => (
              <div key={log.id} className="bg-charcoal-900 border border-charcoal-700 rounded-xl p-3.5 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-charcoal-800 border border-charcoal-700 flex items-center justify-center text-rust-500 font-bold font-display uppercase text-[10px]">
                    {log.wasteType.substring(0, 2)}
                  </div>
                  <div>
                    <p className="font-bold text-white uppercase">{log.wasteType} Log Receipt</p>
                    <p className="text-[9px] text-charcoal-500">Retrieved from Picker {log.pickerId.substring(0, 8)} • Pincode {log.pincode}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-rust-500">{log.weightKg} KG</p>
                  <p className="text-[9px] text-emerald-500 font-bold">✓ SECURED</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
