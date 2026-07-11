import React, { useState } from 'react';
import { RivetedBinIcon } from './RivetedBinIcon';
import { SAMPLE_IMAGES } from './DemoData';
import { 
  Cpu, 
  Upload, 
  Camera, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  Gauge, 
  Scale, 
  ShieldAlert 
} from 'lucide-react';

export const KabadaiAITab: React.FC = () => {
  const [photo, setPhoto] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
      setAnalysisResult(null);
    };
    reader.readAsDataURL(file);
  };

  const runMockAnalysis = () => {
    if (!photo) return;
    setAnalyzing(true);
    setAnalysisResult(null);

    setTimeout(() => {
      // Create high-fidelity mock circular compliance grade
      const grades = [
        {
          purity: 93.4,
          moisture: 1.2,
          labelsFraction: 4.8,
          capsFraction: 0.6,
          contaminants: '0.0%',
          gradeName: 'Grade A PET Bottle Circular Stream',
          confidence: 98.2,
          recommends: '✅ Clean material pile. High quality PET, cleared directly for mechanical pellet shredding.'
        },
        {
          purity: 85.1,
          moisture: 4.5,
          labelsFraction: 8.2,
          capsFraction: 1.3,
          contaminants: '0.9%',
          gradeName: 'Grade B Mixed Household Plastics',
          confidence: 94.7,
          recommends: '⚠️ Standard pile with moderate moisture. Recommended for visual wash pre-processing before shredding.'
        },
        {
          purity: 78.4,
          moisture: 8.9,
          labelsFraction: 10.1,
          capsFraction: 2.2,
          contaminants: '0.4%',
          gradeName: 'Grade C Secondary Contaminated scraps',
          confidence: 91.5,
          recommends: '⚠️ High dampness detected. Pre-sorting required to extract non-recyclable PVC components.'
        }
      ];

      // Random selection or based on photo type if known
      const chosen = grades[Math.floor(Math.random() * grades.length)];
      setAnalysisResult(chosen);
      setAnalyzing(false);
    }, 2500);
  };

  const useSamplePhoto = () => {
    setPhoto(SAMPLE_IMAGES.Plastic);
    setAnalysisResult(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-10">
      
      {/* Intro info box */}
      <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rust-950 border border-rust-500/30 text-rust-500 text-xs font-bold rounded-full uppercase tracking-wider font-mono">
            AI WORKSPACE
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-black text-white uppercase tracking-wide flex items-center gap-2">
            <Cpu className="w-7 h-7 text-rust-500" />
            Kabadai AI Vision Grader
          </h2>
          <p className="text-xs md:text-sm text-charcoal-400 max-w-xl leading-relaxed">
            Test our automated recycling classification models. Upload a photo of post-consumer scraps to calculate moisture, label contamination, polymer grade, and expected circular circular yields instantaneously.
          </p>
        </div>
        <div className="w-16 h-16 bg-charcoal-900 border border-charcoal-700 rounded-2xl flex items-center justify-center shrink-0 mx-auto md:mx-0">
          <RivetedBinIcon className="w-10 h-10" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Upload Column (5 cols) */}
        <div className="md:col-span-5 bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-5 space-y-4">
          <h3 className="font-display font-extrabold text-white uppercase text-sm tracking-wider">Circularity Scan Input</h3>
          
          <div className="border border-charcoal-700 rounded-2xl bg-charcoal-900 overflow-hidden flex flex-col items-center justify-center min-h-[220px] p-4 relative group">
            {photo ? (
              <div className="w-full space-y-3">
                <div className="h-40 w-full flex items-center justify-center relative rounded-lg bg-charcoal-950 p-2">
                  <img src={photo} alt="AI scan target" className="max-h-full max-w-full rounded object-contain" />
                  
                  {analyzing && (
                    <div className="absolute inset-0 bg-charcoal-950/80 flex flex-col items-center justify-center space-y-3">
                      <div className="w-10 h-10 border-4 border-rust-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-[10px] text-rust-500 font-mono uppercase font-bold tracking-widest animate-pulse">Running Vision Scan...</p>
                    </div>
                  )}

                  {analysisResult && (
                    <div className="absolute top-2 right-2 bg-emerald-950/90 border border-emerald-500 text-emerald-400 px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase">
                      Analysis OK
                    </div>
                  )}
                </div>

                {!analyzing && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setPhoto(''); setAnalysisResult(null); }}
                      className="flex-grow bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 rounded-xl py-2 px-3 text-xs font-bold uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer text-center"
                    >
                      Clear Target
                    </button>
                    <button 
                      onClick={runMockAnalysis}
                      className="flex-grow bg-rust-500 hover:bg-rust-400 border border-rust-500 text-white rounded-xl py-2 px-3 text-xs font-extrabold font-display uppercase tracking-wider transition-all cursor-pointer text-center"
                    >
                      Analyze Composition
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center space-y-4 py-6 w-full">
                <div className="w-12 h-12 bg-charcoal-800 rounded-xl border border-charcoal-700 flex items-center justify-center mx-auto text-charcoal-500">
                  <Camera className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-white font-bold uppercase tracking-wider">Select Polymer Scrap target</p>
                  <p className="text-[9px] text-charcoal-400 font-mono">SUPPORT CAMERA SELECTIONS & PHOTO DROPS</p>
                </div>

                <div className="flex flex-col gap-2 pt-2 items-center">
                  <label className="bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-charcoal-300 transition-all cursor-pointer inline-flex items-center gap-1.5 w-max">
                    <Upload className="w-3.5 h-3.5" />
                    Browse Photos
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="hidden" 
                    />
                  </label>
                  <button
                    onClick={useSamplePhoto}
                    className="bg-rust-950/40 hover:bg-rust-900/60 border border-rust-500/30 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-rust-500 transition-all cursor-pointer inline-flex items-center gap-1.5 w-max"
                  >
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    Preload Sample Scrap
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Column (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          {!analysisResult && !analyzing ? (
            <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-8 text-center space-y-4">
              <div className="w-16 h-16 bg-charcoal-900 border border-charcoal-700 rounded-2xl flex items-center justify-center mx-auto text-charcoal-500 shadow-inner">
                <Cpu className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-extrabold text-white uppercase tracking-wider">Awaiting Scan Target</h4>
                <p className="text-xs text-charcoal-400 max-w-sm mx-auto leading-relaxed">
                  Provide an image of recyclables on the left panel and click <strong>Analyze Composition</strong> to generate mock polymer predictions.
                </p>
              </div>
            </div>
          ) : analyzing ? (
            <div className="bg-charcoal-800 border-2 border-charcoal-700 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-rust-500 animate-pulse" />
                <h4 className="font-display font-black text-white uppercase tracking-wider text-sm">Processing Neural Inspection...</h4>
              </div>

              {/* Progress simulation bars */}
              <div className="space-y-4 font-mono text-[10px] uppercase font-bold text-charcoal-400">
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Isolating polymer silhouettes</span>
                    <span className="text-rust-400">75% Complete</span>
                  </div>
                  <div className="w-full h-2 bg-charcoal-900 rounded-full overflow-hidden">
                    <div className="h-full bg-rust-500 w-[75%] animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Evaluating label contaminant fraction</span>
                    <span className="text-rust-400">40% Complete</span>
                  </div>
                  <div className="w-full h-2 bg-charcoal-900 rounded-full overflow-hidden">
                    <div className="h-full bg-rust-500 w-[40%] animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Compiling moisture fraction index</span>
                    <span className="text-rust-400">Pending</span>
                  </div>
                  <div className="w-full h-2 bg-charcoal-900 rounded-full overflow-hidden">
                    <div className="h-full bg-charcoal-700 w-0" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-charcoal-800 border-2 border-rust-500 rounded-3xl p-6 shadow-xl space-y-6 animate-fadeIn">
              
              {/* Header result */}
              <div className="flex items-center justify-between border-b border-charcoal-700/60 pb-4">
                <div>
                  <h4 className="font-display font-black text-white uppercase tracking-wider text-base">{analysisResult.gradeName}</h4>
                  <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">Scanned utilizing model v0.1-vision • Confidence: {analysisResult.confidence}%</p>
                </div>
                <span className="bg-rust-950 text-rust-500 border border-rust-500/30 text-[9px] font-mono font-bold px-3 py-1 rounded-full uppercase shrink-0">Model grade confirmed</span>
              </div>

              {/* Composition metrics grid */}
              <div className="grid grid-cols-2 gap-4 text-center font-mono">
                
                <div className="bg-charcoal-900 border border-charcoal-700 p-4.5 rounded-2xl space-y-1">
                  <span className="text-[10px] text-charcoal-400 font-bold uppercase">Polymer Purity</span>
                  <p className="text-2xl font-display font-black text-emerald-400">{analysisResult.purity}%</p>
                  <p className="text-[8px] text-charcoal-500">CLEAN PET FRACTION</p>
                </div>

                <div className="bg-charcoal-900 border border-charcoal-700 p-4.5 rounded-2xl space-y-1">
                  <span className="text-[10px] text-charcoal-400 font-bold uppercase">Moisture Dampness</span>
                  <p className="text-2xl font-display font-black text-rust-400">{analysisResult.moisture}%</p>
                  <p className="text-[8px] text-charcoal-500">DRY WEIGHT BASIS</p>
                </div>

                <div className="bg-charcoal-900 border border-charcoal-700 p-4.5 rounded-2xl space-y-1">
                  <span className="text-[10px] text-charcoal-400 font-bold uppercase">Adhesive Labels</span>
                  <p className="text-xl font-display font-black text-white">{analysisResult.labelsFraction}%</p>
                  <p className="text-[8px] text-charcoal-500">CONTAMINATION ESTIMATE</p>
                </div>

                <div className="bg-charcoal-900 border border-charcoal-700 p-4.5 rounded-2xl space-y-1">
                  <span className="text-[10px] text-charcoal-400 font-bold uppercase">Cap polymers (PP/PE)</span>
                  <p className="text-xl font-display font-black text-white">{analysisResult.capsFraction}%</p>
                  <p className="text-[8px] text-charcoal-500">CAP RESIDUE FRACTION</p>
                </div>

              </div>

              {/* Recommendation Box */}
              <div className="bg-charcoal-900 border border-charcoal-700/60 p-4 rounded-2xl flex items-start gap-3">
                <div className="p-2 bg-rust-950 border border-rust-500/20 text-rust-500 rounded-xl shrink-0">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div className="space-y-1 text-xs leading-relaxed">
                  <h5 className="font-bold text-white uppercase tracking-wider font-display">AI Circular recommendation</h5>
                  <p className="text-charcoal-300 font-sans">{analysisResult.recommends}</p>
                </div>
              </div>

              {/* Blockchain info */}
              <div className="border-t border-charcoal-700/60 pt-4 flex items-center justify-between text-[9px] font-mono text-charcoal-400 uppercase font-semibold">
                <span>Vision node ID: PORT-86bda774</span>
                <span className="text-rust-500">Circularity Score: 94.7% optimal circular return</span>
              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
};
