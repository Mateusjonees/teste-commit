-- Remove a obrigatoriedade do created_by na tabela clients
ALTER TABLE clients ALTER COLUMN created_by DROP NOT NULL;
