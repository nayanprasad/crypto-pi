-- Database Schema for Crypto-to-INR Transaction API
-- PostgreSQL Schema

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(30) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login_at TIMESTAMP,
    
    -- Constraints
    CONSTRAINT users_username_check CHECK (length(username) >= 3),
    CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- User sessions table
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT true,
    
    -- Indexes
    INDEX idx_user_sessions_token_hash (token_hash),
    INDEX idx_user_sessions_user_id (user_id),
    INDEX idx_user_sessions_expires_at (expires_at)
);

-- Transactions table (from existing schema)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_wallet VARCHAR(150) NOT NULL,
    merchant_upi VARCHAR(100) NOT NULL,
    amount_inr DECIMAL(10,2) NOT NULL,
    amount_crypto DECIMAL(18,8) NOT NULL,
    crypto_asset VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL,
    cardano_tx_hash VARCHAR(64),
    upi_utr VARCHAR(20),
    smart_contract_address VARCHAR(150) NOT NULL,
    exchange_rate DECIMAL(10,4) NOT NULL,
    gas_fee DECIMAL(10,8) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    error_message TEXT,
    
    -- Indexes
    INDEX idx_transactions_user_id (user_id),
    INDEX idx_transactions_user_wallet (user_wallet),
    INDEX idx_transactions_status (status),
    INDEX idx_transactions_created_at (created_at),
    INDEX idx_transactions_cardano_tx_hash (cardano_tx_hash),
    INDEX idx_transactions_upi_utr (upi_utr)
);

-- Liquidity Pool table
CREATE TABLE liquidity_pool (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_type VARCHAR(10) NOT NULL,
    total_balance DECIMAL(18,8) NOT NULL,
    reserved_balance DECIMAL(18,8) NOT NULL,
    available_balance DECIMAL(18,8) NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(asset_type)
);

-- Exchange Rate History
CREATE TABLE exchange_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    crypto_asset VARCHAR(10) NOT NULL,
    rate_inr DECIMAL(10,4) NOT NULL,
    recorded_at TIMESTAMP DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_exchange_rates_asset_time (crypto_asset, recorded_at)
);

-- User activity log (optional)
CREATE TABLE user_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL,
    description TEXT,
    metadata JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_user_activities_user_id (user_id),
    INDEX idx_user_activities_type (activity_type),
    INDEX idx_user_activities_created_at (created_at)
);

-- Functions and Triggers

-- Update updated_at timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at 
    BEFORE UPDATE ON transactions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_liquidity_pool_updated_at 
    BEFORE UPDATE ON liquidity_pool 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Initial data

-- Insert initial liquidity pool data
INSERT INTO liquidity_pool (asset_type, total_balance, reserved_balance, available_balance) VALUES
('INR', 5000000.00, 0.00, 5000000.00),
('ADA', 100000.00000000, 0.00000000, 100000.00000000),
('USDC', 60000.00000000, 0.00000000, 60000.00000000),
('USDT', 60000.00000000, 0.00000000, 60000.00000000);

-- Insert initial exchange rates
INSERT INTO exchange_rates (crypto_asset, rate_inr) VALUES
('ADA', 35.50),
('USDC', 83.20),
('USDT', 83.15);

-- Views for reporting

-- User statistics view
CREATE VIEW user_stats AS
SELECT 
    COUNT(*) as total_users,
    COUNT(*) FILTER (WHERE is_active = true) as active_users,
    COUNT(*) FILTER (WHERE is_active = false) as inactive_users,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_users_30d,
    COUNT(*) FILTER (WHERE last_login_at >= NOW() - INTERVAL '7 days') as active_users_7d
FROM users;

-- Transaction statistics view
CREATE VIEW transaction_stats AS
SELECT 
    COUNT(*) as total_transactions,
    COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_transactions,
    COUNT(*) FILTER (WHERE status = 'FAILED') as failed_transactions,
    SUM(amount_inr) FILTER (WHERE status = 'COMPLETED') as total_volume_inr,
    AVG(amount_inr) FILTER (WHERE status = 'COMPLETED') as avg_transaction_amount,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as transactions_24h,
    SUM(amount_inr) FILTER (WHERE status = 'COMPLETED' AND created_at >= NOW() - INTERVAL '24 hours') as volume_24h
FROM transactions;

-- Comments
COMMENT ON TABLE users IS 'User accounts with basic authentication';
COMMENT ON TABLE user_sessions IS 'Active user sessions for authentication';
COMMENT ON TABLE transactions IS 'Crypto to UPI payment transactions';
COMMENT ON TABLE liquidity_pool IS 'Liquidity pool balances for different assets';
COMMENT ON TABLE exchange_rates IS 'Historical exchange rates for crypto assets';
COMMENT ON TABLE user_activities IS 'User activity log for audit trail';

-- Indexes for performance
CREATE INDEX CONCURRENTLY idx_transactions_user_created 
    ON transactions(user_id, created_at DESC) 
    WHERE user_id IS NOT NULL;

CREATE INDEX CONCURRENTLY idx_user_sessions_active 
    ON user_sessions(user_id, expires_at) 
    WHERE is_active = true;

-- Security: Row Level Security (RLS) examples
-- Enable RLS on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Example RLS policies (adjust based on your application needs)
-- Users can only see their own data
CREATE POLICY users_own_data ON users
    FOR ALL
    TO application_role
    USING (id = current_setting('app.current_user_id')::uuid);

-- Users can only see their own sessions
CREATE POLICY user_sessions_own_data ON user_sessions
    FOR ALL
    TO application_role
    USING (user_id = current_setting('app.current_user_id')::uuid);

-- Users can only see their own transactions
CREATE POLICY transactions_own_data ON transactions
    FOR ALL
    TO application_role
    USING (user_id = current_setting('app.current_user_id')::uuid);
