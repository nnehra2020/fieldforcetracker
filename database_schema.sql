-- Users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  phone VARCHAR,
  role VARCHAR DEFAULT 'employee',
  territory VARCHAR,
  department VARCHAR,
  designation VARCHAR,
  employee_id VARCHAR UNIQUE,
  manager_email VARCHAR,
  joining_date DATE,
  salary NUMERIC(10, 2),
  address TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by VARCHAR,
  last_login TIMESTAMP,
  auth_provider VARCHAR DEFAULT 'email',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR NOT NULL,
  address TEXT,
  phone VARCHAR,
  type VARCHAR,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Attendance table
CREATE TABLE attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  date DATE NOT NULL,
  check_in_time TIMESTAMP,
  check_out_time TIMESTAMP,
  check_in_latitude DECIMAL(10, 8),
  check_in_longitude DECIMAL(11, 8),
  check_in_address TEXT,
  check_out_latitude DECIMAL(10, 8),
  check_out_longitude DECIMAL(11, 8),
  check_out_address TEXT,
  status VARCHAR DEFAULT 'checked_in',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Visits table
CREATE TABLE visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  customer_id UUID REFERENCES customers(id),
  visit_type VARCHAR,
  visit_purpose VARCHAR,
  visit_outcome VARCHAR,
  notes TEXT,
  requirements TEXT,
  visit_latitude DECIMAL(10, 8),
  visit_longitude DECIMAL(11, 8),
  visit_address TEXT,
  photo_url TEXT,
  photo_metadata JSONB,
  order_value NUMERIC(12, 2),
  distance_from_customer INTEGER,
  is_verified BOOLEAN DEFAULT false,
  geofence_status VARCHAR,
  geofence_override_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Additional columns for customers to match UI fields
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS state TEXT,
  ADD COLUMN IF NOT EXISTS postal_code TEXT,
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS contact_person TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT;

-- Insert sample customers
INSERT INTO customers (name, address, phone, type, latitude, longitude) VALUES
('Tata Motors - Pune Plant', 'Pimpri-Chinchwad, Pune, Maharashtra', '+91 98765 43210', 'Manufacturing', 18.6298, 73.7997),
('Mahindra & Mahindra - Chennai', 'Sriperumbudur, Chennai, Tamil Nadu', '+91 87654 32109', 'Assembly Plant', 12.9716, 80.2911),
('Bajaj Auto - Aurangabad', 'Waluj MIDC, Aurangabad, Maharashtra', '+91 76543 21098', 'Manufacturing', 19.8762, 75.3433),
('Hero MotoCorp - Gurgaon', 'Sector 26, Gurgaon, Haryana', '+91 98765 11111', 'R&D Center', 28.4595, 77.0266);

-- Insert sample users
INSERT INTO users (email, name, role, territory, employee_id) VALUES
('rajesh.kumar@autorobotics.com', 'Rajesh Kumar', 'sales_executive', 'Western India', 'AR001'),
('priya.sharma@autorobotics.com', 'Priya Sharma', 'sales_executive', 'Northern India', 'AR002'),
('admin@autorobotics.com', 'Admin User', 'admin', 'All India', 'AR999');
