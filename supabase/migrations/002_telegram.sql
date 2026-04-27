-- Telegram Bot uchun qo'shimcha jadvallar

-- 1. Bot sessiyalari (foydalanuvchi holati uchun)
CREATE TABLE telegram_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id   BIGINT UNIQUE NOT NULL,
  username      TEXT,
  phone_number  TEXT,
  patient_id    UUID REFERENCES patients(id) ON DELETE SET NULL,
  current_state TEXT DEFAULT 'idle', -- idle, awaiting_name, awaiting_dob, awaiting_gender, awaiting_symptoms
  temp_data     JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Telegram orqali yaratilgan konsultatsiyalar (aloqasi)
CREATE TABLE telegram_consultations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID REFERENCES telegram_sessions(id) ON DELETE CASCADE,
  consultation_id UUID REFERENCES consultations(id) ON DELETE CASCADE,
  original_message TEXT,
  voice_url       TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RLS siyosatlari
ALTER TABLE telegram_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_consultations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_users" ON telegram_sessions
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "auth_users" ON telegram_consultations
  FOR ALL USING (auth.role() = 'authenticated');

-- 4. Indexlar (tezkorlik uchun)
CREATE INDEX idx_telegram_sessions_telegram_id ON telegram_sessions(telegram_id);
CREATE INDEX idx_telegram_sessions_phone ON telegram_sessions(phone_number);
CREATE INDEX idx_telegram_sessions_patient ON telegram_sessions(patient_id);
