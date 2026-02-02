import React, { useRef, useState } from 'react';
import { Upload, FileText, Play, RotateCcw, X, Image as ImageIcon, Trash2, Database } from 'lucide-react';

interface InputSectionProps {
  onAnalyze: (text: string, image?: string, dataset?: string) => void;
  isAnalyzing: boolean;
}

const DEFAULT_EXAMPLE = `Patient: John Doe (DOB: 05/12/1978)
Date: October 26, 2023

Subjective:
Patient is a 45-year-old male presenting with a 3-day history of productive cough and fever (102°F). Reports shortness of breath upon exertion. No known drug allergies. History of hypertension and Type 2 Diabetes.

Objective:
BP: 145/90 mmHg, HR: 98 bpm, RR: 20, O2 Sat: 94% on RA.
Lungs: Crackles noted in right lower lobe.
Heart: Regular rate and rhythm.

Assessment:
1. Community-acquired pneumonia (likely right lower lobe).
2. Uncontrolled Hypertension.
3. Type 2 Diabetes Mellitus.

Plan:
1. Start Amoxicillin 500mg TID for 7 days.
2. Continue Lisinopril 10mg daily.
3. Check HbA1c.
4. Tylenol as needed for fever.
5. Follow up in 1 week.`;

const DATASETS = [
  "General Practice",
  "Cardiology",
  "Oncology",
  "Pediatrics",
  "Neurology",
  "Emergency Medicine"
];

export const InputSection: React.FC<InputSectionProps> = ({ onAnalyze, isAnalyzing }) => {
  const [text, setText] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);
  const [dataset, setDataset] = useState<string>(DATASETS[0]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleTextFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setText(content);
    };
    reader.readAsText(file);
    // Reset value so same file can be selected again if needed
    e.target.value = '';
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAnalyze = () => {
    if (text.trim() || image) {
      onAnalyze(text, image || undefined, dataset);
    }
  };

  const loadExample = () => {
    setText(DEFAULT_EXAMPLE);
    setImage(null);
  };

  const clearAll = () => {
    setText('');
    setImage(null);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
        <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-600" />
          Input & Data Source
        </h2>
        <div className="flex gap-2">
           <button
            onClick={loadExample}
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 px-2 py-1 rounded transition-colors"
          >
            Load Example
          </button>
          <button
            onClick={clearAll}
            className="text-xs font-medium text-slate-500 hover:text-red-600 px-2 py-1 rounded transition-colors"
            title="Clear all inputs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Dataset Selection */}
      <div className="px-4 py-3 bg-white border-b border-slate-100">
        <label className="text-xs font-medium text-slate-500 mb-1 block">Training Dataset Context</label>
        <select 
          value={dataset}
          onChange={(e) => setDataset(e.target.value)}
          className="w-full text-sm p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {DATASETS.map(ds => (
            <option key={ds} value={ds}>{ds} Dataset</option>
          ))}
        </select>
        <p className="text-[10px] text-slate-400 mt-1">
          *Selects the specialized medical model bias for better handwriting recognition accuracy.
        </p>
      </div>

      {/* Main Input Area */}
      <div className="flex-1 p-0 relative flex flex-col min-h-0">
        {image ? (
          <div className="flex-1 p-4 bg-slate-100 flex items-center justify-center relative overflow-hidden">
             <img src={image} alt="Uploaded clinical note" className="max-h-full max-w-full object-contain rounded shadow-lg" />
             <button 
               onClick={() => setImage(null)}
               className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 hover:text-red-700 hover:bg-white shadow-sm border border-slate-200 transition-colors"
             >
               <Trash2 className="w-4 h-4" />
             </button>
          </div>
        ) : (
          <textarea
            className="flex-1 w-full resize-none p-4 text-sm text-slate-700 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            placeholder="Paste clinical notes here, or upload a text file..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
        )}
        
        {/* Hidden Inputs */}
        <input
          type="file"
          accept=".txt,.md,.csv"
          ref={fileInputRef}
          className="hidden"
          onChange={handleTextFileUpload}
        />
        <input
          type="file"
          accept="image/*"
          ref={imageInputRef}
          className="hidden"
          onChange={handleImageUpload}
        />
      </div>

      {/* Action Bar */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col gap-3">
        <div className="flex gap-2">
           <button
            onClick={() => imageInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            title="Upload Handwriting Image"
          >
            <ImageIcon className="w-4 h-4 text-indigo-500" />
            Upload Handwriting
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import Text
          </button>
        </div>
        
        <button
          onClick={handleAnalyze}
          disabled={(!text.trim() && !image) || isAnalyzing}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-md
            ${(!text.trim() && !image) || isAnalyzing 
              ? 'bg-slate-400 cursor-not-allowed shadow-none' 
              : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-95'
            }`}
        >
          {isAnalyzing ? (
            <>
              <RotateCcw className="w-4 h-4 animate-spin" />
              Processing Dataset...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Analyze Clinical Data
            </>
          )}
        </button>
      </div>
    </div>
  );
};