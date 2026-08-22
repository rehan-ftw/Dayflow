USE dayflow;

INSERT IGNORE INTO leave_types (name, description)
VALUES
  ('Paid', 'Annual paid leave'),
  ('Sick', 'Leave for illness or recovery'),
  ('Unpaid', 'Leave without paid balance deduction');

INSERT INTO leave_balances (employee_id, leave_type_id, year, allocated_days, used_days)
SELECT
  e.id,
  lt.id,
  YEAR(CURDATE()),
  CASE lt.name
    WHEN 'Paid' THEN 12.00
    WHEN 'Sick' THEN 6.00
    ELSE 0.00
  END,
  0.00
FROM employees e
CROSS JOIN leave_types lt
WHERE NOT EXISTS (
  SELECT 1
  FROM leave_balances lb
  WHERE lb.employee_id = e.id
    AND lb.leave_type_id = lt.id
    AND lb.year = YEAR(CURDATE())
);
