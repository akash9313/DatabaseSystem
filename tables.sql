DROP DATABASE employee_project_db;

CREATE DATABASE employee_project_db;
USE employee_project_db;

-- ======================
-- ADMIN
-- ======================

CREATE TABLE admin(
admin_id INT AUTO_INCREMENT PRIMARY KEY,
email VARCHAR(100) UNIQUE,
password VARCHAR(255),
salt VARCHAR(64) DEFAULT ''
);

-- ======================
-- ADMIN SALT TRIGGER
-- ======================

DELIMITER //
CREATE TRIGGER before_admin_insert
BEFORE INSERT ON admin
FOR EACH ROW
BEGIN
    IF NEW.salt IS NULL OR NEW.salt = '' THEN
        SET NEW.salt = MD5(RAND());
    END IF;
END //
DELIMITER ;

-- Insert default admin with hashed password
-- Password: admin@123
-- Note: We set a fixed salt for the initial insert to ensure hashing works correctly during SQL setup
INSERT INTO admin(email, salt, password)
VALUES ('admin@gmail.com', 'admin_salt_123', SHA2(CONCAT('admin@123', 'admin_salt_123'), 256));



-- ======================
-- DEPARTMENT
-- ======================

CREATE TABLE department(
department_id INT AUTO_INCREMENT PRIMARY KEY,
department_name VARCHAR(50) UNIQUE
);

INSERT INTO department(department_name)
VALUES
('HR'),
('IT'),
('Finance'),
('Marketing'),
('Operations');


-- ======================
-- EMPLOYEE
-- ======================

CREATE TABLE employee(
employee_id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
email VARCHAR(100) UNIQUE,
password VARCHAR(255),
salt VARCHAR(64) DEFAULT '',
phone VARCHAR(15),
department_id INT,
designation VARCHAR(50),
experience_years INT,
availability_status VARCHAR(20),

FOREIGN KEY(department_id) REFERENCES department(department_id)
);

-- ======================
-- AUTOMATIC SALT TRIGGER
-- ======================

DELIMITER //
CREATE TRIGGER before_employee_insert
BEFORE INSERT ON employee
FOR EACH ROW
BEGIN
    IF NEW.salt IS NULL OR NEW.salt = '' THEN
        SET NEW.salt = MD5(RAND());
    END IF;
END //
DELIMITER ;




-- ======================
-- SKILL
-- ======================

CREATE TABLE skill(
skill_id INT AUTO_INCREMENT PRIMARY KEY,
skill_name VARCHAR(50),
skill_category VARCHAR(50),
description TEXT
);

-- ======================
-- PROJECT
-- ======================

CREATE TABLE project(
project_id INT AUTO_INCREMENT PRIMARY KEY,
project_name VARCHAR(100),
project_description TEXT,
start_date DATE,
end_date DATE,
project_status VARCHAR(20)
);


-- ======================
-- EMPLOYEE SKILL
-- ======================

CREATE TABLE employee_skill(
emp_skill_id INT AUTO_INCREMENT PRIMARY KEY,
employee_id INT,
skill_id INT,
proficiency_level VARCHAR(20),
years_of_experience INT,

FOREIGN KEY(employee_id) REFERENCES employee(employee_id),
FOREIGN KEY(skill_id) REFERENCES skill(skill_id)
);

-- ======================
-- PROJECT SKILL
-- ======================

CREATE TABLE project_skill(
project_skill_id INT AUTO_INCREMENT PRIMARY KEY,
project_id INT,
skill_id INT,
required_level VARCHAR(20),

FOREIGN KEY(project_id) REFERENCES project(project_id),
FOREIGN KEY(skill_id) REFERENCES skill(skill_id)
);

-- ======================
-- ALLOCATION
-- ======================

CREATE TABLE allocation(
allocation_id INT AUTO_INCREMENT PRIMARY KEY,
employee_id INT,
project_id INT,
role_in_project VARCHAR(50),
allocation_date DATE,

FOREIGN KEY(employee_id) REFERENCES employee(employee_id),
FOREIGN KEY(project_id) REFERENCES project(project_id)
);

CREATE TABLE project_files(
  project_file_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT,
  project_id INT,
  original_name VARCHAR(255),
  stored_name VARCHAR(255),
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(employee_id) REFERENCES employee(employee_id),
  FOREIGN KEY(project_id) REFERENCES project(project_id)
);

SELECT 
e.employee_id,
e.name,
e.email,
d.department_name AS department,
e.designation
FROM employee e
JOIN department d 
ON e.department_id = d.department_id