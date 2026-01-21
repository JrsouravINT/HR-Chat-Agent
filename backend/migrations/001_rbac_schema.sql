-- ============================================================================
-- Role-Based Access Control (RBAC) Schema
-- ============================================================================
-- This schema adds user role management to enable separate dashboards
-- for Super Admin, HR Admin, and Employee users

-- 1. Create user_roles table
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('employee', 'hr_admin', 'super_admin')),
    assigned_by UUID REFERENCES auth.users(id),
    assigned_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create index for faster role lookups
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);

-- 2. Enhance escalations table
ALTER TABLE escalations 
ADD COLUMN IF NOT EXISTS resolved_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
ADD COLUMN IF NOT EXISTS category VARCHAR(50),
ADD COLUMN IF NOT EXISTS employee_email VARCHAR(255);

-- Create index for escalation queries
CREATE INDEX idx_escalations_status ON escalations(status);
CREATE INDEX idx_escalations_priority ON escalations(priority);
CREATE INDEX idx_escalations_employee_id ON escalations(employee_id);

-- 3. Create FAQs table
CREATE TABLE IF NOT EXISTS faqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    frequency INT DEFAULT 1,
    category VARCHAR(50),
    last_asked TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_by UUID REFERENCES auth.users(id)
);

-- Create indexes for FAQs
CREATE INDEX idx_faqs_category ON faqs(category);
CREATE INDEX idx_faqs_status ON faqs(status);
CREATE INDEX idx_faqs_frequency ON faqs(frequency DESC);

-- 4. Create analytics cache table
CREATE TABLE IF NOT EXISTS analytics_cache (
    metric_name VARCHAR(100) PRIMARY KEY,
    metric_value JSONB NOT NULL,
    calculated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

-- 5. Create function to auto-assign default role to new users
CREATE OR REPLACE FUNCTION assign_default_role()
RETURNS TRIGGER AS $$
BEGIN
    -- Assign 'employee' role by default to all new users
    INSERT INTO user_roles (user_id, role)
    VALUES (NEW.id, 'employee')
    ON CONFLICT (user_id) DO NOTHING;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-assign role on user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION assign_default_role();

-- 6. Insert initial super admin (update email as needed)
-- IMPORTANT: Run this after creating your first user account
-- UPDATE user_roles SET role = 'super_admin' WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com');

-- 7. Row Level Security (RLS) Policies

-- Enable RLS on tables
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE escalations ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_queries ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own role
CREATE POLICY "Users can view own role"
    ON user_roles FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Super admins can manage all roles
CREATE POLICY "Super admins manage roles"
    ON user_roles FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() AND role = 'super_admin'
        )
    );

-- Policy: Employees can only see their own queries
CREATE POLICY "Employees view own queries"
    ON employee_queries FOR SELECT
    USING (
        employee_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() AND role IN ('hr_admin', 'super_admin')
        )
    );

-- Policy: Escalations - employees see own, admins see all
CREATE POLICY "Escalations access policy"
    ON escalations FOR SELECT
    USING (
        employee_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() AND role IN ('hr_admin', 'super_admin')
        )
    );

-- Policy: Only HR/Super Admin can update escalations
CREATE POLICY "Admins update escalations"
    ON escalations FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() AND role IN ('hr_admin', 'super_admin')
        )
    );

-- Policy: FAQs viewable by all, manageable by admins
CREATE POLICY "FAQs viewable by all"
    ON faqs FOR SELECT
    USING (status = 'active');

CREATE POLICY "Admins manage FAQs"
    ON faqs FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() AND role IN ('hr_admin', 'super_admin')
        )
    );

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function to get user role
CREATE OR REPLACE FUNCTION get_user_role(p_user_id UUID)
RETURNS VARCHAR AS $$
    SELECT role FROM user_roles WHERE user_id = p_user_id;
$$ LANGUAGE SQL STABLE;

-- Function to check if user has role
CREATE OR REPLACE FUNCTION user_has_role(p_user_id UUID, p_role VARCHAR)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = p_user_id AND role = p_role
    );
$$ LANGUAGE SQL STABLE;

-- Function to update FAQ frequency
CREATE OR REPLACE FUNCTION increment_faq_frequency(p_faq_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE faqs
    SET frequency = frequency + 1,
        last_asked = NOW()
    WHERE id = p_faq_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Verification Queries
-- ============================================================================

-- Check if schema is set up correctly
-- SELECT COUNT(*) as user_roles_count FROM user_roles;
-- SELECT COUNT(*) as faqs_count FROM faqs;
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'escalations';
