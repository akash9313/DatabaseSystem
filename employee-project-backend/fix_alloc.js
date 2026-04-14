const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Akash@9313",
  database: "employee_project_db"
});

db.connect(() => {
  console.log("Updating allocations to point to correct projects...\n");
  
  db.query("DELETE FROM allocation", () => {
    const sql = `INSERT INTO allocation (employee_id, project_id, role_in_project, allocation_date) VALUES
      (1, 10, 'Backend Developer', '2025-03-01'),
      (1, 11, 'Backend Engineer', '2025-03-02'),
      (1, 12, 'Frontend Dev', '2024-10-01'),
      (2, 10, 'API Developer', '2025-03-02'),
      (3, 11, 'Frontend Developer', '2025-03-03'),
      (5, 11, 'Full Stack Developer', '2025-03-04'),
      (4, 11, 'UI Designer', '2025-03-05'),
      (6, 10, 'Project Manager', '2025-03-01'),
      (7, 12, 'QA Engineer', '2024-10-01')`;
    
    db.query(sql, () => {
      console.log("✓ Allocations updated!");
      console.log("\nEmployee 1 now allocated to:");
      console.log("  - Project 10: Platform Redesign (Ongoing)");
      console.log("  - Project 11: Data Pipeline (Planned)");
      console.log("  - Project 12: Mobile App v2 (Completed)");
      db.end();
      process.exit(0);
    });
  });
});
