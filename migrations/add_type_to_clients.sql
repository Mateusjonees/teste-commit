-- Adiciona a coluna type à tabela clients se ela não existir
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS type TEXT;

-- Atualiza os registros existentes, definindo um valor padrão se necessário
UPDATE clients 
SET type = 'regular' 
WHERE type IS NULL;
