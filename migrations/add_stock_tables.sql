-- Tabela de itens do estoque
CREATE TABLE stock_items (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    quantity INTEGER DEFAULT 0,
    min_quantity INTEGER DEFAULT 0,
    unit TEXT,
    category TEXT,
    location TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de movimentações do estoque
CREATE TABLE stock_movements (
    id SERIAL PRIMARY KEY,
    item_id INTEGER REFERENCES stock_items(id),
    type TEXT NOT NULL, -- 'in' ou 'out'
    quantity INTEGER NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX idx_stock_items_name ON stock_items(name);
CREATE INDEX idx_stock_movements_item_id ON stock_movements(item_id);
CREATE INDEX idx_stock_movements_type ON stock_movements(type);

-- Habilitar Row Level Security
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Criar políticas de acesso
CREATE POLICY "Users can view all stock items" ON stock_items FOR SELECT USING (true);
CREATE POLICY "Users can insert stock items" ON stock_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update stock items" ON stock_items FOR UPDATE USING (true);

CREATE POLICY "Users can view all stock movements" ON stock_movements FOR SELECT USING (true);
CREATE POLICY "Users can insert stock movements" ON stock_movements FOR INSERT WITH CHECK (true);

-- Criar trigger para atualizar updated_at
CREATE TRIGGER update_stock_items_updated_at 
    BEFORE UPDATE ON stock_items 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
