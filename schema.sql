-- Database schema for DomBosco Neuropsychology Management System
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    cpf TEXT,
    tab_access JSONB,
    change_history JSONB DEFAULT '[]'::jsonb,
    academic_info JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Roles table
CREATE TABLE roles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_custom BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clients table
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    birth_date DATE,
    age INTEGER,
    phone TEXT,
    email TEXT,
    address TEXT,
    emergency_contact TEXT,
    emergency_phone TEXT,
    medical_history TEXT,
    current_medications TEXT,
    referral_source TEXT,
    insurance_info TEXT,
    notes TEXT,
    status TEXT DEFAULT 'active',
    type TEXT,
    created_by INTEGER REFERENCES users(id),
    change_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Appointments table
CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    time TEXT NOT NULL,
    duration INTEGER DEFAULT 60,
    type TEXT,
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    therapist_id INTEGER REFERENCES users(id),
    created_by INTEGER REFERENCES users(id),
    change_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Schedules table
CREATE TABLE schedules (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    time TEXT NOT NULL,
    duration INTEGER DEFAULT 60,
    type TEXT,
    assigned_to_user_id INTEGER REFERENCES users(id),
    assigned_to_user_name TEXT,
    created_by INTEGER REFERENCES users(id),
    change_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily notes table (financial notes)
CREATE TABLE daily_notes (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    content TEXT NOT NULL,
    amount DECIMAL(10,2),
    type TEXT, -- 'income', 'expense', 'note'
    category TEXT,
    created_by INTEGER REFERENCES users(id),
    change_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- General documents table
CREATE TABLE general_documents (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    type TEXT, -- 'document', 'note', 'meeting'
    date DATE,
    created_by INTEGER REFERENCES users(id),
    change_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info', -- 'info', 'warning', 'error', 'success'
    user_id INTEGER REFERENCES users(id),
    is_read BOOLEAN DEFAULT false,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_clients_name ON clients(name);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_appointments_date ON appointments(date);
CREATE INDEX idx_appointments_client_id ON appointments(client_id);
CREATE INDEX idx_schedules_date ON schedules(date);
CREATE INDEX idx_daily_notes_date ON daily_notes(date);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_daily_notes_updated_at BEFORE UPDATE ON daily_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_general_documents_updated_at BEFORE UPDATE ON general_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default users (matching the current system)
INSERT INTO users (id, username, password, name, role, address, phone, email, cpf, academic_info) VALUES
(1, 'director', 'admin123', 'Diretoria Geral', 'director', NULL, NULL, NULL, NULL, NULL),
(2, 'staff', 'staff123', 'Funcionário', 'staff', NULL, NULL, NULL, NULL, NULL),
(3, 'financeiro', 'admin123', 'Financeiro', 'financeiro', NULL, NULL, NULL, NULL, NULL),
(4, 'tatiana_neuro', 'admin123', 'Coordenadora Tatiana (Floresta)', 'coordinator_floresta', NULL, NULL, NULL, NULL, NULL),
(5, 'frances', 'intern123', 'Frances Jane Bifano Freddi', 'intern', 'rua Castelo de Windsor 475/301 - bairro Castelo - Belo Horizonte MG.', '(31)99826-6514', 'fjanebifano@gmail.com', '629.398.156-15', '{"institution": "IESLA", "graduationPeriod": "5°", "education": "Análise e Desenvolvimento de Sistemas", "discipline": "Neuropsicologia Infantil"}'),
(6, 'vanessa', 'intern123', 'Vanessa', 'intern', 'Av. B, 456', '(21) 92222-2222', 'vanessa@example.com', '222.333.444-55', '{"institution": "Centro Universitário", "graduationPeriod": "7º Semestre", "education": "Psicologia", "discipline": "Reabilitação Cognitiva"}'),
(7, 'luciana', 'intern123', 'Luciana Villela Moyses', 'intern', 'Rua Deputado Gregoriano Canedo 18 Trevo', '(31)99745-2225', 'luttivillela@gmail.com', '781.904.106-44', '{"institution": "IESLA", "graduationPeriod": "7º Período", "education": "Letras", "discipline": ""}'),
(8, 'debora', 'intern123', 'Debora', 'intern', 'Travessa D, 101', '(21) 94444-4444', 'debora@example.com', '444.555.666-77', '{"institution": "Universidade Estadual", "graduationPeriod": "8º Semestre", "education": "Psicologia", "discipline": "Neurociências"}'),
(9, 'renata', 'intern123', 'Renata', 'intern', 'Estrada E, 202', '(21) 95555-5555', 'renata@example.com', '555.666.777-88', '{"institution": "Universidade Federal", "graduationPeriod": "5º Semestre", "education": "Terapia Ocupacional", "discipline": "Cognição"}'),
(10, 'nathalia', 'intern123', 'Nathalia', 'intern', 'Rua F, 303', '(21) 96666-6666', 'nathalia@example.com', '666.777.888-99', '{"institution": "Centro Universitário", "graduationPeriod": "7º Semestre", "education": "Psicopedagogia", "discipline": "Aprendizagem"}'),
(11, 'walisson', 'intern123', 'Walisson', 'intern', 'Av. G, 404', '(21) 97777-7777', 'walisson@example.com', '777.888.999-00', '{"institution": "Faculdade Particular", "graduationPeriod": "6º Semestre", "education": "Fonoaudiologia", "discipline": "Linguagem"}'),
(12, 'tatiana', 'intern123', 'Tatiana', 'intern', 'Rua H, 505', '(21) 98888-8888', 'tatiana@example.com', '888.999.000-11', '{"institution": "Universidade Estadual", "graduationPeriod": "8º Semestre", "education": "Psicologia", "discipline": "Saúde Mental"}'),
(13, 'luiz', 'intern123', 'Luiz', 'intern', 'Alameda I, 606', '(21) 99999-9999', 'luiz@example.com', '999.000.111-22', '{"institution": "Universidade Federal", "graduationPeriod": "5º Semestre", "education": "Psicologia", "discipline": "Avaliação Psicológica"}'),
(14, 'pedro', 'intern123', 'Pedro', 'intern', 'Rua J, 707', '(21) 90000-0000', 'pedro@example.com', '000.111.222-33', '{"institution": "Centro Universitário", "graduationPeriod": "6º Semestre", "education": "Psicologia", "discipline": "Desenvolvimento"}'),
(18, 'raquel', 'admin123', 'Coordenadora Raquel (Floresta)', 'coordinator_floresta', NULL, NULL, NULL, NULL, NULL),
(19, 'tatiana_admin', 'admin123', 'Tatiane', 'coordinator_madre', NULL, NULL, NULL, NULL, NULL),
(21, 'musica', 'teste123', 'Maria Melodia', 'musictherapist', 'Rua da Harmonia, 123', '(31) 98877-6655', 'maria.melodia@example.com', '111.222.333-44', '{"institution": "Conservatório Musical", "graduationPeriod": "Pós-graduação", "education": "Musicoterapia", "discipline": "Musicoterapia Clínica"}');

-- Insert default roles
INSERT INTO roles (id, name, is_custom) VALUES
('director', 'Diretor', false),
('staff', 'Funcionário', false),
('financeiro', 'Financeiro', false),
('coordinator_floresta', 'Coordenador Floresta', false),
('coordinator_madre', 'Coordenador Madre', false),
('intern', 'Estagiário', false),
('musictherapist', 'Musicoterapeuta', false),
('psychologist', 'Psicólogo', false),
('neuropsychologist', 'Neuropsicólogo', false);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE general_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create policies (basic - can be refined based on specific requirements)
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update their own record" ON users FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can view all roles" ON roles FOR SELECT USING (true);
CREATE POLICY "Users can view all clients" ON clients FOR SELECT USING (true);
CREATE POLICY "Users can insert clients" ON clients FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update clients" ON clients FOR UPDATE USING (true);

CREATE POLICY "Users can view all appointments" ON appointments FOR SELECT USING (true);
CREATE POLICY "Users can insert appointments" ON appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update appointments" ON appointments FOR UPDATE USING (true);

CREATE POLICY "Users can view all schedules" ON schedules FOR SELECT USING (true);
CREATE POLICY "Users can insert schedules" ON schedules FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update schedules" ON schedules FOR UPDATE USING (true);

CREATE POLICY "Users can view all daily notes" ON daily_notes FOR SELECT USING (true);
CREATE POLICY "Users can insert daily notes" ON daily_notes FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update daily notes" ON daily_notes FOR UPDATE USING (true);

CREATE POLICY "Users can view all general documents" ON general_documents FOR SELECT USING (true);
CREATE POLICY "Users can insert general documents" ON general_documents FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update general documents" ON general_documents FOR UPDATE USING (true);

CREATE POLICY "Users can view all notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Users can insert notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update notifications" ON notifications FOR UPDATE USING (true);
