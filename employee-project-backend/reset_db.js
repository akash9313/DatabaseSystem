const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Akash@9313",
  database: "employee_project_db"
});

db.connect((err) => {
  if (err) {
    console.log("Database connection error:", err);
    process.exit(1);
  }
  console.log("Connected to database");
});

// Clear existing data
const dropAllocations = "DELETE FROM allocation";
const dropProjectFiles = "DELETE FROM project_files";
const dropProjects = "DELETE FROM project";

db.query(dropAllocations, (err) => {
  if (err) console.log("Error clearing allocations:", err);
  else console.log("Cleared allocations");
});

db.query(dropProjectFiles, (err) => {
  if (err) console.log("Error clearing project_files:", err);
  else console.log("Cleared project_files");
});

db.query(dropProjects, (err) => {
  if (err) console.log("Error clearing projects:", err);
  else console.log("Cleared projects");
  
  // Insert new projects
  const insertProjects = `
    INSERT INTO project (project_name, project_description, start_date, end_date, project_status)
    VALUES
    ('Platform Redesign', 'Full redesign of the customer portal', '2025-01-10', '2026-06-30', 'Ongoing'),
    ('Data Pipeline', 'ETL pipeline for analytics', '2026-04-01', '2026-09-30', 'Planned'),
    ('Mobile App v2', 'Second version of the mobile application', '2024-07-01', '2025-01-01', 'Completed'),
    ('Employee Skill Tracker', 'System to manage employee skills', '2025-01-10', '2025-06-30', 'Ongoing'),
    ('AI Resume Screening Tool', 'AI based recruitment system', '2025-03-01', '2025-09-01', 'Planned')
  `;
  
  db.query(insertProjects, (err) => {
    if (err) console.log("Error inserting projects:", err);
    else {
      console.log("Inserted new projects");
      
      // Insert new allocations
      const insertAllocations = `
        INSERT INTO allocation (employee_id, project_id, role_in_project, allocation_date)
        VALUES
        (1, 1, 'Backend Developer', '2025-03-01'),
        (1, 2, 'Backend Engineer', '2025-03-02'),
        (1, 3, 'Frontend Dev', '2025-03-03'),
        (2, 1, 'API Developer', '2025-03-02'),
        (3, 2, 'Frontend Developer', '2025-03-03'),
        (5, 2, 'Full Stack Developer', '2025-03-04'),
        (4, 2, 'UI Designer', '2025-03-05'),
        (6, 1, 'Project Manager', '2025-03-01'),
        (7, 3, 'QA Engineer', '2024-10-01')
      `;
      
      db.query(insertAllocations, (err) => {
        if (err) console.log("Error inserting allocations:", err);
        else console.log("Inserted new allocations");
        
        db.end(() => {
          console.log("\nDatabase update complete!");
          console.log("Employee 1 now has 3 projects:");
          console.log("  1. Platform Redesign (Ongoing)");
          console.log("  2. Data Pipeline (Planned)");
          console.log("  3. Mobile App v2 (Completed)");
          process.exit(0);
        });
      });
    }
  });
});
