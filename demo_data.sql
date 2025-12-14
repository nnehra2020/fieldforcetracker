-- Demo attendance data
INSERT INTO attendance (user_id, date, check_in_time, check_in_latitude, check_in_longitude, check_in_address, status) 
SELECT id, CURRENT_DATE, '2024-01-15 09:30:00', 18.6298, 73.7997, 'Pimpri-Chinchwad, Pune, Maharashtra', 'checked_in'
FROM users WHERE email = 'rajesh.kumar@autorobotics.com';

-- Demo visit data with location verification
INSERT INTO visits (user_id, customer_id, visit_type, visit_purpose, notes, requirements, visit_latitude, visit_longitude, visit_address, distance_from_customer, is_verified, created_at)
SELECT 
  u.id, 
  c.id, 
  'sales_call', 
  'requirement_discussion', 
  'Discussed robotic arm requirements for assembly line. Customer interested in 6-axis industrial robots for welding applications.',
  'Industrial robotic arms (6-axis), Welding automation system, Safety sensors, Programming training',
  18.6300, 
  73.7995, 
  'Near Tata Motors Plant, Pimpri-Chinchwad',
  45,
  true,
  '2024-01-15 11:30:00'
FROM users u, customers c 
WHERE u.email = 'rajesh.kumar@autorobotics.com' 
AND c.name = 'Tata Motors - Pune Plant';

-- Demo suspicious visit (location mismatch)
INSERT INTO visits (user_id, customer_id, visit_type, visit_purpose, notes, requirements, visit_latitude, visit_longitude, visit_address, distance_from_customer, is_verified, created_at)
SELECT 
  u.id, 
  c.id, 
  'sales_call', 
  'follow_up', 
  'Follow-up call for quotation discussion.',
  'Quotation review, delivery timeline',
  19.0760, 
  72.8777, 
  'Mumbai, Maharashtra',
  2500,
  false,
  '2024-01-15 14:30:00'
FROM users u, customers c 
WHERE u.email = 'priya.sharma@autorobotics.com' 
AND c.name = 'Hero MotoCorp - Gurgaon';