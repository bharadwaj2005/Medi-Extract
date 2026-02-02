import React, { useState } from 'react';
import { extractClinicalData } from './services/geminiService';
import { ClinicalExtractionResult, AppState } from './types';
import { InputSection } from './components/InputSection';
import { Dashboard } from './components/Dashboard';
import { Stethoscope, Github, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [data, setData] = useState<ClinicalExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (text: string, image?: string, dataset?: string) => {
    setAppState(AppState.ANALYZING);
    setError(null);
    try {
      const result = await extractClinicalData(text, image, dataset);
      setData(result);
      setAppState(AppState.SUCCESS);
    } catch (err) {
      console.error(err);
      setError("Failed to process clinical data. Please check the input and try again.");
      setAppState(AppState.ERROR);
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {/* Sidebar - Purely Visual/Navigation */}
      <aside className="w-16 md:w-64 bg-slate-900 flex flex-col items-center md:items-start py-6 md:px-6 transition-all duration-300 shadow-xl z-20">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-500 p-2 rounded-lg shadow-lg shadow-indigo-500/30">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white hidden md:block tracking-tight">MediExtract AI</span>
        </div>

        <nav className="flex-1 w-full space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 bg-indigo-600/20 text-indigo-300 rounded-lg border border-indigo-500/30 cursor-pointer">
            <BookOpen className="w-5 h-5" />
            <span className="hidden md:block text-sm font-medium">Extraction</span>
          </div>
          {/* Placeholder links for aesthetics */}
          <div className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-not-allowed opacity-50">
            <Github className="w-5 h-5" />
            <span className="hidden md:block text-sm font-medium">History</span>
          </div>
        </nav>

        <div className="hidden md:block text-xs text-slate-500 mt-auto">
         
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 justify-between shadow-sm z-10">
          <h1 className="text-lg font-semibold text-slate-800">New Session</h1>
          <div className="flex items-center gap-3">
             <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded border border-green-200">System Operational</span>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            
            {/* Input Column */}
            <div className="lg:col-span-5 h-full flex flex-col min-h-[400px]">
              <InputSection 
                onAnalyze={handleAnalyze} 
                isAnalyzing={appState === AppState.ANALYZING} 
              />
              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                  <span className="font-bold">Error:</span> {error}
                </div>
              )}
            </div>

            {/* Results Column */}
            <div className="lg:col-span-7 h-full overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative">
              <Dashboard 
                data={data} 
                loading={appState === AppState.ANALYZING} 
              />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;