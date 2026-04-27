-- 1. pgvector extensionni yoqish
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Bemorlar jadvali (HIPAA-aligned)
CREATE TABLE patients (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   TEXT NOT NULL,
  date_of_birth DATE,
  gender      TEXT CHECK (gender IN ('male','female','other')),
  phone       TEXT,
  address     TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Konsultatsiyalar jadvali
CREATE TABLE consultations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id          UUID REFERENCES patients(id) ON DELETE CASCADE,
  symptoms            TEXT NOT NULL,
  anamnesis           TEXT,
  differential_dx     JSONB,
  treatment_plan      TEXT,
  is_scientific_grade BOOLEAN DEFAULT FALSE,
  confirmed_by_doctor BOOLEAN DEFAULT FALSE,
  source              TEXT DEFAULT 'manual',
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Lab natijalari
CREATE TABLE lab_results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID REFERENCES consultations(id) ON DELETE CASCADE,
  test_name       TEXT NOT NULL,
  value           NUMERIC,
  unit            TEXT,
  reference_min   NUMERIC,
  reference_max   NUMERIC,
  is_abnormal     BOOLEAN DEFAULT FALSE,
  ai_comment      TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PDF kutubxona (RAG uchun)
CREATE TABLE medical_documents (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT NOT NULL,
  source     TEXT,
  file_path  TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Vector chunks (RAG uchun asosiy jadval)
CREATE TABLE document_chunks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES medical_documents(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  embedding   vector(1536),
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Vector search funksiyasi
CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding vector(1536),
  match_count     INT DEFAULT 5
)
RETURNS TABLE(id UUID, content TEXT, similarity FLOAT)
LANGUAGE sql STABLE AS $$
  SELECT id, content,
         1 - (embedding <=> query_embedding) AS similarity
  FROM document_chunks
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$$;

-- Row Level Security (RLS) -- muhim!
ALTER TABLE patients         ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results       ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks   ENABLE ROW LEVEL SECURITY;

-- Hamma authenticated user uchun (MVP uchun yetarli)
CREATE POLICY "auth_users" ON patients
  FOR ALL USING (auth.role() = 'authenticated');
  
CREATE POLICY "auth_users" ON consultations
  FOR ALL USING (auth.role() = 'authenticated');
  
CREATE POLICY "auth_users" ON lab_results
  FOR ALL USING (auth.role() = 'authenticated');
  
CREATE POLICY "auth_users" ON medical_documents
  FOR ALL USING (auth.role() = 'authenticated');
  
CREATE POLICY "auth_users" ON document_chunks
  FOR ALL USING (auth.role() = 'authenticated');
