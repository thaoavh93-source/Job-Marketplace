-- Job Marketplace Database Schema for Railway MySQL
-- Run this script after creating MySQL database on Railway

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    firebase_uid VARCHAR(255) UNIQUE,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create Wallets table
CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    balance DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Jobs table
CREATE TABLE IF NOT EXISTS jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    location VARCHAR(255),
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('open', 'in_progress', 'completed', 'cancelled') DEFAULT 'open',
    creator_id INT NOT NULL,
    doer_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doer_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    from_user INT NOT NULL,
    to_user INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (from_user) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Ratings table
CREATE TABLE IF NOT EXISTS ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    rater_id INT NOT NULL,
    rated_user_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (rater_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (rated_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Reports table
CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reporter_id INT NOT NULL,
    reported_user_id INT NOT NULL,
    job_id INT NULL,
    reason ENUM('inappropriate_behavior', 'payment_issue', 'spam', 'fake_job', 'other') NOT NULL,
    description TEXT,
    status ENUM('pending', 'investigating', 'resolved', 'dismissed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE SET NULL
);

-- Create Password Reset table
CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert demo data
INSERT IGNORE INTO users (name, email, firebase_uid, role, is_active) VALUES
('Admin User', 'admin@jobmarket.com', 'admin123', 'admin', TRUE),
('Complete User 123', 'complete123@example.com', 'complete123', 'user', TRUE),
('Test Complete 789', 'testcomplete789@example.com', 'testcomplete789', 'user', TRUE),
('Worker 999', 'worker999@example.com', 'worker999', 'user', TRUE);

-- Insert demo wallets
INSERT IGNORE INTO wallets (user_id, balance) 
SELECT id, 1000.00 FROM users WHERE email IN (
    'admin@jobmarket.com', 
    'complete123@example.com', 
    'testcomplete789@example.com', 
    'worker999@example.com'
);

-- Insert demo jobs
INSERT IGNORE INTO jobs (title, description, category, location, amount, status, creator_id) VALUES
('Thiết kế Logo và Branding', 'Cần thiết kế logo chuyên nghiệp cho startup công nghệ, bao gồm logo, business card, letterhead', 'Design', 'Remote', 350.00, 'open', 1),
('Phát triển Website E-commerce', 'Xây dựng website bán hàng online với ReactJS, NodeJS, thanh toán online, quản lý inventory', 'Development', 'Ho Chi Minh City', 1500.00, 'open', 1),
('Viết Content Blog SEO', 'Viết 20 bài blog về technology trends, mỗi bài 1200-1500 từ, SEO optimized, research kỹ', 'Writing', 'Remote', 600.00, 'open', 1),
('Video Marketing Campaign', 'Sản xuất 5 video quảng cáo sản phẩm, thời lượng 30-60s mỗi video, chỉnh sửa chuyên nghiệp', 'Video', 'Hanoi', 800.00, 'open', 1),
('Digital Marketing Strategy', 'Lập kế hoạch marketing tổng thể, chạy ads Facebook/Google, phân tích ROI, báo cáo hàng tuần', 'Marketing', 'Remote', 1200.00, 'open', 1);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_creator_id ON jobs(creator_id);
CREATE INDEX idx_jobs_doer_id ON jobs(doer_id);
CREATE INDEX idx_transactions_job_id ON transactions(job_id);
CREATE INDEX idx_ratings_job_id ON ratings(job_id);
CREATE INDEX idx_reports_status ON reports(status);

