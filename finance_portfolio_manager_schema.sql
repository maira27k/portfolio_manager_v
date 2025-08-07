CREATE DATABASE finance_portfolio_manager;

USE finance_portfolio_manager;

CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS portfolio_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT 1,
    name VARCHAR(50) NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    quantity INT NOT NULL,
    purchase_price DECIMAL(10,2) NOT NULL,
    current_price DECIMAL(10,2),
    purchase_date DATE DEFAULT (CURRENT_DATE),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_portfolio_user_id (user_id),
    INDEX idx_portfolio_symbol (symbol)
);


CREATE TABLE IF NOT EXISTS transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT 1,
    type ENUM('BUY', 'SELL') NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    stt_amount DECIMAL(8,2) DEFAULT 0,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_transactions_user_id (user_id),
    INDEX idx_transactions_date (date),
    INDEX idx_transactions_symbol (symbol)
);


CREATE TABLE IF NOT EXISTS performance_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT 1,
    date DATE NOT NULL,
    portfolio_value DECIMAL(12,2) NOT NULL,
    return_percentage DECIMAL(8,4) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_performance_user_date (user_id, date)
);


CREATE TABLE IF NOT EXISTS tax_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT 1,
    type VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    financial_year INT NOT NULL,
    tax_rate DECIMAL(5,2),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tax_records_user_year (user_id, financial_year)
);


CREATE TABLE IF NOT EXISTS benchmark_data (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    index_name ENUM('SENSEX', 'NIFTY') NOT NULL,
    value DECIMAL(10,2) NOT NULL,
    change_percent DECIMAL(6,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_date_index (date, index_name),
    INDEX idx_benchmark_date (date)
);


CREATE TABLE IF NOT EXISTS indian_stocks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    sector VARCHAR(100),
    current_price DECIMAL(10,2) NOT NULL,
    change_percent DECIMAL(6,4) DEFAULT 0,
    market_cap BIGINT,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_stocks_symbol (symbol)
);


-- MOCK DATA INSERTION
-- =====================================================

-- Insert default user
INSERT IGNORE INTO users (id, email, first_name, last_name, password_hash) VALUES
(1, 'demo@vm2.com', 'Demo', 'User', '$2b$10$dummy.hash.for.demo.user.only');

-- Insert Indian stocks master data (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO indian_stocks (symbol, company_name, sector, current_price, change_percent, market_cap) VALUES
('RELIANCE', 'Reliance Industries Limited', 'Oil & Gas', 2456.75, 1.2, 1659000000000),
('TCS', 'Tata Consultancy Services Limited', 'Information Technology', 3789.50, -0.8, 1378000000000),
('HDFCBANK', 'HDFC Bank Limited', 'Banking', 1678.90, 0.5, 931000000000),
('INFY', 'Infosys Limited', 'Information Technology', 1456.25, 2.1, 619000000000),
('HINDUNILVR', 'Hindustan Unilever Limited', 'FMCG', 2234.80, -1.5, 524000000000),
('ICICIBANK', 'ICICI Bank Limited', 'Banking', 987.65, 0.9, 692000000000),
('BHARTIARTL', 'Bharti Airtel Limited', 'Telecommunications', 876.45, 1.8, 468000000000),
('ITC', 'ITC Limited', 'FMCG', 456.30, -0.3, 568000000000),
('SBIN', 'State Bank of India', 'Banking', 654.20, 2.5, 583000000000),
('LT', 'Larsen & Toubro Limited', 'Construction', 3456.75, 1.1, 486000000000);

-- Insert portfolio items (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO portfolio_items (id, user_id, name, symbol, quantity, purchase_price, current_price, purchase_date) VALUES
(1, 1, 'RELIANCE', 'RELIANCE', 50, 2400.00, 2456.75, '2024-01-15'),
(2, 1, 'TCS', 'TCS', 25, 3800.00, 3789.50, '2024-01-20'),
(3, 1, 'HDFCBANK', 'HDFCBANK', 75, 1650.00, 1678.90, '2024-02-01'),
(4, 1, 'INFY', 'INFY', 30, 1400.00, 1456.25, '2024-02-15');

-- Insert transactions (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO transactions (id, user_id, type, symbol, quantity, price, amount, stt_amount, date) VALUES
(1, 1, 'BUY', 'RELIANCE', 50, 2400.00, 120000.00, 120.00, '2024-01-15'),
(2, 1, 'BUY', 'TCS', 35, 3800.00, 133000.00, 133.00, '2024-01-20'),
(3, 1, 'SELL', 'TCS', 10, 3850.00, 38500.00, 96.25, '2024-01-25'),
(4, 1, 'BUY', 'HDFCBANK', 75, 1650.00, 123750.00, 123.75, '2024-02-01'),
(5, 1, 'BUY', 'INFY', 30, 1400.00, 42000.00, 42.00, '2024-02-15');

-- Insert performance logs (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO performance_logs (id, user_id, date, portfolio_value, return_percentage) VALUES
(1, 1, '2024-01-01', 500000.00, 8.5000),
(2, 1, '2024-02-01', 525000.00, 12.3000),
(3, 1, '2024-03-01', 490000.00, -2.1000),
(4, 1, '2024-04-01', 560000.00, 15.7000),
(5, 1, '2024-05-01', 578000.00, 18.2000),
(6, 1, '2024-06-01', 595000.00, 21.5000);

-- Insert tax records (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO tax_records (id, user_id, type, amount, financial_year, tax_rate, description) VALUES
(1, 1, 'Short Term Capital Gains', 15000.00, 2024, 15.60, 'STCG on equity shares sold within 1 year'),
(2, 1, 'Long Term Capital Gains', 8000.00, 2024, 10.40, 'LTCG on equity shares sold after 1 year (above ₹1 lakh)'),
(3, 1, 'Securities Transaction Tax', 1200.00, 2024, 0.25, 'STT on equity delivery transactions');

-- Insert SENSEX benchmark data (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO benchmark_data (id, date, index_name, value, change_percent) VALUES
(1, '2024-01-01', 'SENSEX', 72500.50, 0.0000),
(2, '2024-02-01', 'SENSEX', 73650.25, 1.5862),
(3, '2024-03-01', 'SENSEX', 72420.75, -0.1100),
(4, '2024-04-01', 'SENSEX', 74850.30, 3.2414),
(5, '2024-05-01', 'SENSEX', 75920.45, 4.7172),
(6, '2024-06-01', 'SENSEX', 76845.60, 5.9931);

-- Insert NIFTY benchmark data (EXACT DATA FROM FRONTEND)
INSERT IGNORE INTO benchmark_data (id, date, index_name, value, change_percent) VALUES
(7, '2024-01-01', 'NIFTY', 21950.50, 0.0000),
(8, '2024-02-01', 'NIFTY', 22350.25, 1.8207),
(9, '2024-03-01', 'NIFTY', 21820.75, -0.5914),
(10, '2024-04-01', 'NIFTY', 22650.30, 3.1879),
(11, '2024-05-01', 'NIFTY', 23120.45, 5.3310),
(12, '2024-06-01', 'NIFTY', 23485.60, 6.9931);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check data insertion
SELECT 'Users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'Portfolio Items', COUNT(*) FROM portfolio_items
UNION ALL
SELECT 'Transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'Performance Logs', COUNT(*) FROM performance_logs
UNION ALL
SELECT 'Tax Records', COUNT(*) FROM tax_records
UNION ALL
SELECT 'Benchmark Data', COUNT(*) FROM benchmark_data
UNION ALL
SELECT 'Indian Stocks', COUNT(*) FROM indian_stocks;

-- Sample portfolio overview
SELECT 
    p.symbol,
    p.quantity,
    p.purchase_price,
    p.current_price,
    (p.quantity * p.purchase_price) as invested_amount,
    (p.quantity * p.current_price) as current_value,
    (p.quantity * p.current_price) - (p.quantity * p.purchase_price) as unrealized_pnl
FROM portfolio_items p
WHERE p.user_id = 1;

COMMIT;
