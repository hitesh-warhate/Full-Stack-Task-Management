-- seed.sql
-- Note: Replace password with actual bcrypt hashed password if testing authentication.
-- Currently, passwords must be hashed, so it's better to register users via the API first.
-- This file is provided as an example.

INSERT INTO users (name, email, password) VALUES 
('Test User', 'test@example.com', '$2a$10$7Z8V.3w41hP5DqH23t1DQuF.9.4Qh1zW616335133612345678901'); -- mock hash

INSERT INTO tasks (title, description, status, priority, due_date, user_id) VALUES
('Finish project', 'Complete the Task Management System', 'in-progress', 'high', '2023-12-31', 1),
('Buy groceries', 'Milk, Bread, Eggs', 'pending', 'medium', '2023-10-15', 1),
('Call Bob', 'Ask about the upcoming meeting', 'completed', 'low', '2023-10-01', 1);
