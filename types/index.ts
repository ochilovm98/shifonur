export interface Patient {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
}

export interface Consultation {
  id: string;
  patient_id: string;
  symptoms: string;
  anamnesis: string | null;
  differential_dx: DiagnosisResult[] | null;
  treatment_plan: string | null;
  is_scientific_grade: boolean;
  confirmed_by_doctor: boolean;
  source: 'manual' | 'telegram' | 'voice';
  created_at: string;
}

export interface DiagnosisResult {
  name: string;
  probability: number;
  key_symptoms: string[];
  next_steps: string;
}

export interface LabResult {
  id: string;
  consultation_id: string;
  test_name: string;
  value: number | null;
  unit: string | null;
  reference_min: number | null;
  reference_max: number | null;
  is_abnormal: boolean;
  ai_comment: string | null;
  created_at: string;
}

export interface MedicalDocument {
  id: string;
  title: string;
  source: string | null;
  file_path: string | null;
  created_at: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface MatchChunkResult {
  id: string;
  content: string;
  similarity: number;
}
