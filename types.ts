export interface Medication {
  name: string;
  dosage?: string;
  frequency?: string;
  route?: string;
}

export interface Condition {
  name: string;
  status: 'Active' | 'Resolved' | 'Chronic' | 'History Of' | 'Suspected';
  icd10_potential_code?: string;
}

export interface VitalSign {
  name: string;
  value: string | number;
  unit: string;
  timestamp?: string;
}

export interface Procedure {
  name: string;
  date?: string;
  notes?: string;
}

export interface PatientDemographics {
  name?: string;
  age?: string | number;
  gender?: string;
  dob?: string;
  mrn?: string; // Medical Record Number
}

export interface ClinicalExtractionResult {
  demographics: PatientDemographics;
  summary: string;
  medications: Medication[];
  conditions: Condition[];
  allergies: string[];
  vitals: VitalSign[];
  procedures: Procedure[];
  confidence_score: number; // 0-100 indicating model confidence
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}