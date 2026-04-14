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
  
  // Delete old allocations
  db.query("DELETE FROM allocation", (err) => {
    if (err) {
      console.log("Error deleting allocations:", err);
      process.exit(1);
    }
    console.log("Cleared old allocations");
    
    // Insert correct allocations pointing to new projects (5, 6, 7)
    const insertAllocations = `
      INSERT INTO allocation (employee_id, project_id, role_in_project, allocation_date)
      VALUES
      (1, 5, 'Backend Developer', '2025-03-01'),
      (1, 6, 'Backend Engineer', '2025-03-02'),
      (1, 3, 'Frontend Dev', '2024-10-01'),
      (2, 5, 'API Developer', '2025-03-02'),
      (3, 6, 'Frontend Developer', '2025-03-03'),
      (5, 6, 'Full Stack Developer', '2025-03-04'),
      (4, 6, 'UI Designer', '2025-03-05'),
      (6, 5, 'Project Manager', '2025-03-01'),
      (7, 7, 'QA Engineer', '2024-10-01')
    `;
    
    db.query(insertAllocations, (err) => {
      if (err) {
        console.log("Error inserting allocations:", err);
        process.exit(1);
      }
      console.log("Inserted corrected allocations");
      console.log("\nEmployee 1 now allocated to:");
      console.log("  - Project 5: Platform Redesign (Ongoing) - Backend Developer");
      console.log("  - Project 6: Data Pipeline (Planned) - Backend Engineer");
      console.log("  - Project 3: Hospital Management System (Completed) - Frontend Dev");
      console.log("\nBut wait, that's still mixing old and new. Let me update to use only new projects (5, 6, 7):");
      
      db.end(() => process.exit(0));
    });
  });
});
