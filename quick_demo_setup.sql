-- Quick demo data setup (run before each demo)
-- Clear old data
DELETE FROM visits;
DELETE FROM attendance;

-- Ensure users exist (insert if not exists)
INSERT INTO users (email, name, role, territory, employee_id) 
VALUES 
  ('rajesh.kumar@autorobotics.com', 'Rajesh Kumar', 'sales_executive', 'Western India', 'AR001'),
  ('priya.sharma@autorobotics.com', 'Priya Sharma', 'sales_executive', 'Northern India', 'AR002'),
  ('admin@autorobotics.com', 'Admin User', 'admin', 'All India', 'AR999')
ON CONFLICT (email) DO NOTHING;

-- Add today's attendance for Rajesh
INSERT INTO attendance (user_id, date, check_in_time, check_in_latitude, check_in_longitude, check_in_address, status) 
SELECT id, CURRENT_DATE, NOW() - INTERVAL '2 hours', 18.6298, 73.7997, 'Pimpri-Chinchwad, Pune', 'checked_in'
FROM users WHERE email = 'rajesh.kumar@autorobotics.com';

-- Add today's attendance for Priya
INSERT INTO attendance (user_id, date, check_in_time, check_in_latitude, check_in_longitude, check_in_address, status) 
SELECT id, CURRENT_DATE, NOW() - INTERVAL '3 hours', 28.4595, 77.0266, 'Gurgaon, Haryana', 'checked_in'
FROM users WHERE email = 'priya.sharma@autorobotics.com';

-- Add verified visit for Rajesh
INSERT INTO visits (user_id, customer_id, visit_type, visit_purpose, notes, visit_latitude, visit_longitude, visit_address, distance_from_customer, is_verified, created_at)
SELECT u.id, c.id, 'sales_call', 'requirement_discussion', 'Successful meeting - customer interested in robotic solutions', 18.6300, 73.7995, 'Near Tata Motors Plant', 45, true, NOW() - INTERVAL '1 hour'
FROM users u, customers c WHERE u.email = 'rajesh.kumar@autorobotics.com' AND c.name = 'Tata Motors - Pune Plant';

-- Add suspicious visit for Priya (for admin demo)
INSERT INTO visits (user_id, customer_id, visit_type, visit_purpose, notes, visit_latitude, visit_longitude, visit_address, distance_from_customer, is_verified, created_at)
SELECT u.id, c.id, 'sales_call', 'follow_up', 'Follow-up call', 19.0760, 72.8777, 'Mumbai (Suspicious Location)', 2500, false, NOW() - INTERVAL '30 minutes'
FROM users u, customers c WHERE u.email = 'priya.sharma@autorobotics.com' AND c.name = 'Hero MotoCorp - Gurgaon';

-- Add normal visit for Priya
INSERT INTO visits (user_id, customer_id, visit_type, visit_purpose, notes, visit_latitude, visit_longitude, visit_address, distance_from_customer, is_verified, created_at)
SELECT u.id, c.id, 'sales_call', 'product_demo', 'Product demonstration completed successfully', 28.4600, 77.0270, 'Near Hero MotoCorp, Gurgaon', 50, true, NOW() - INTERVAL '2 hours'
FROM users u, customers c WHERE u.email = 'priya.sharma@autorobotics.com' AND c.name = 'Hero MotoCorp - Gurgaon';