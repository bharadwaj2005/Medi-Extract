import React, { useState } from 'react';
import { ClinicalExtractionResult } from '../types';
import { 
  User, 
  Activity, 
  Pill, 
  AlertTriangle, 
  Stethoscope, 
  ClipboardList,
  CheckCircle2,
  Code
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  data: ClinicalExtractionResult | null;
  loading: boolean;
}

const StatCard = ({ title, value, icon: Icon, colorClass }: { title: string, value: string | number | undefined, icon: any, colorClass: string }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start gap-3">
    <div className={`p-2 rounded-lg ${colorClass}`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
      <p className="text-lg font-bold text-slate-800">{value || "N/A"}</p>
    </div>
  </div>
);

const SectionHeader = ({ title, icon: Icon }: { title: string, icon: any }) => (
  <div className="flex items-center gap-2 mb-3 mt-6 pb-2 border-b border-slate-100">
    <Icon className="w-4 h-4 text-indigo-500" />
    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">{title}</h3>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ data, loading }) => {
  const [viewMode, setViewMode] = useState<'visual' | 'json'>('visual');

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm font-medium animate-pulse">Extracting clinical entities...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-300">
        <ClipboardList className="w-16 h-16 opacity-50" />
        <p className="text-sm">Enter clinical notes to generate structured data.</p>
      </div>
    );
  }

  // Chart data preparation for vitals if available
  const vitalsChartData = data.vitals.map(v => ({
    name: v.name,
    value: parseFloat(String(v.value).replace(/[^0-9.]/g, '')) || 0,
    unit: v.unit
  })).filter(v => v.value > 0);

  return (
    <div className="h-full overflow-y-auto pr-2">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-xl font-bold text-slate-900">Patient Analysis</h2>
           <p className="text-xs text-slate-500">Confidence Score: <span className="font-semibold text-green-600">{data.confidence_score}%</span></p>
        </div>
        <div className="flex gap-1 bg-slate-200 p-1 rounded-lg">
          <button 
            onClick={() => setViewMode('visual')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'visual' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Visual
          </button>
          <button 
            onClick={() => setViewMode('json')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'json' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            JSON
          </button>
        </div>
      </div>

      {viewMode === 'json' ? (
        <div className="bg-slate-900 rounded-xl p-4 overflow-hidden">
          <pre className="text-xs text-green-400 font-mono overflow-auto max-h-[600px]">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
            <h4 className="text-xs font-bold text-indigo-800 uppercase mb-2">Executive Summary</h4>
            <p className="text-sm text-indigo-900 leading-relaxed">{data.summary}</p>
          </div>

          {/* Demographics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Patient Name" value={data.demographics.name} icon={User} colorClass="bg-blue-500" />
            <StatCard title="Age / Gender" value={`${data.demographics.age || '?'} / ${data.demographics.gender || '?'}`} icon={Activity} colorClass="bg-emerald-500" />
            <StatCard title="DOB" value={data.demographics.dob} icon={Activity} colorClass="bg-purple-500" />
            <StatCard title="MRN" value={data.demographics.mrn} icon={ClipboardList} colorClass="bg-orange-500" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Conditions */}
            <div>
              <SectionHeader title="Diagnoses & Conditions" icon={Stethoscope} />
              <div className="space-y-2">
                {data.conditions.length === 0 && <p className="text-sm text-slate-400 italic">No conditions detected.</p>}
                {data.conditions.map((cond, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm flex justify-between items-center group hover:border-indigo-300 transition-colors">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{cond.name}</p>
                      {cond.icd10_potential_code && (
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 mt-1 inline-block">
                          ICD-10: {cond.icd10_potential_code}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase
                      ${cond.status.toLowerCase().includes('active') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}
                    `}>
                      {cond.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Medications */}
            <div>
              <SectionHeader title="Medications" icon={Pill} />
              <div className="space-y-2">
                 {data.medications.length === 0 && <p className="text-sm text-slate-400 italic">No medications detected.</p>}
                 {data.medications.map((med, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm flex items-start gap-3 hover:border-indigo-300 transition-colors">
                    <div className="bg-indigo-50 p-2 rounded-full mt-1">
                      <Pill className="w-3 h-3 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{med.name}</p>
                      <p className="text-xs text-slate-500">
                        {med.dosage} • {med.frequency} • {med.route}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             {/* Vitals & Allergies */}
             <div>
                <SectionHeader title="Vital Signs" icon={Activity} />
                {data.vitals.length > 0 ? (
                  <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
                     <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={vitalsChartData} layout="vertical" margin={{ left: 40 }}>
                             <XAxis type="number" hide />
                             <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 11}} />
                             <Tooltip 
                                cursor={{fill: '#f1f5f9'}}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                             />
                             <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20}>
                                {vitalsChartData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#818cf8'} />
                                ))}
                             </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                     </div>
                     <div className="grid grid-cols-2 gap-2 mt-4">
                        {data.vitals.map((v, i) => (
                          <div key={i} className="flex justify-between text-xs border-b border-slate-100 pb-1">
                             <span className="text-slate-500">{v.name}</span>
                             <span className="font-semibold text-slate-700">{v.value} {v.unit}</span>
                          </div>
                        ))}
                     </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">No vitals recorded.</p>
                )}
             </div>

             <div>
               <SectionHeader title="Allergies & Alerts" icon={AlertTriangle} />
               {data.allergies.length > 0 ? (
                 <div className="flex flex-wrap gap-2">
                   {data.allergies.map((allergy, idx) => (
                     <span key={idx} className="flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-100 px-3 py-1.5 rounded-full text-sm font-medium">
                       <AlertTriangle className="w-3 h-3" />
                       {allergy}
                     </span>
                   ))}
                 </div>
               ) : (
                 <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg border border-green-100">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-sm font-medium">No Known Allergies (NKDA)</span>
                 </div>
               )}

               {/* Procedures */}
               <SectionHeader title="Procedures / Plan" icon={Code} />
               <ul className="list-disc list-inside space-y-1">
                  {data.procedures.length === 0 && <li className="text-sm text-slate-400 italic list-none">No procedures found.</li>}
                  {data.procedures.map((proc, i) => (
                    <li key={i} className="text-sm text-slate-700">
                      <span className="font-medium">{proc.name}</span>
                      {proc.date && <span className="text-slate-400 text-xs ml-2">({proc.date})</span>}
                    </li>
                  ))}
               </ul>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};