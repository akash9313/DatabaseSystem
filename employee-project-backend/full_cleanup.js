const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Akash@9313", 
  database: "employee_project_db"
});

db.connect((err) => {
  if (err) {
    console.log("Connection error:", err);
    process.exit(1);
  }
  
  console.log("Cleaning up database...\n");
  
  // Disable foreign key checks
  db.query("SET FOREIGN_KEY_CHECKS=0", (err) => {
    if (err) console.log(err);
    
    // Clear all data
    const queries = [
      "DELETE FROM project_files",
      "DELETE FROM allocation",
      "DELETE FROM project_skill",
      "DELETE FROM project",
    ];
    
    let completed = 0;
    queries.forEach(query => {
      db.query(query, (err) => {
        if (err) console.log(`Error: ${query}`, err);
        else console.log(`✓ ${query}`);
        
        completed++;
        if (completed === queries.length) {
          // Now insert clean data
          insertCleanData();
        }
      });
    });
  });
  
  function insertCleanData() {
    console.log("\nInserting clean data...\n");
    
    // Insert correct projects
    const projectsSQL = `
      INSERT INTO project (project_name, project_description, start_date, end_date, project_status)
      VALUES
      ('Platform Redesign', 'Full redesign of the customer portal', '2025-01-10', '2026-06-30', 'Ongoing'),
      ('Data Pipeline', 'ETL pipeline for analytics', '2026-04-01', '2026-09-30', 'Planned'),
      ('Mobile App v2', 'Second version of the mobile application', '2024-07-01', '2025-01-01', 'Completed')
    `;
    
    db.query(projectsSQL, (err) => {
      if (err) console.log("Error inserting projects:", err);
      else console.log("✓ Inserted 3 projects:");
      console.log("  1. Platform Redesign (Ongoing)");
      console.log("  2. Data Pipeline (Planned)");
      console.log("  3. Mobile App v2 (Completed)");
      
      // Insert allocations
      const allocationsSQL = `
        INSERT INTO allocation (employee_id, project_id, role_in_project, allocation_date)
        VALUES
        (1, 1, 'Backend Developer', '2025-03-01'),
        (1, 2, 'Backend Engineer', '2025-03-02'),
        (1, 3, 'Frontend Dev', '2024-10-01'),
        (2, 1, 'API Developer', '2025-03-02'),
        (3, 2, 'Frontend Developer', '2025-03-03'),
        (5, 2, 'Full Stack Developer', '2025-03-04'),
        (4, 2, 'UI Designer', '2025-03-05'),
        (6, 1, 'Project Manager', '2025-03-01'),
        (7, 3, 'QA Engineer', '2024-10-01')
      `;
      
      db.query(allocationsSQL, (err) => {
        if (err) console.log("Error inserting allocations:", err);
        else console.log("\n✓ Inserted allocations");
        console.log("  Employee 1 → Projects 1, 2, 3 (all 3 projects!)");
        
        // Re-enable foreign key checks
        db.query("SET FOREIGN_KEY_CHECKS=1", (err) => {
          if (err) console.log(err);
          
          console.log("\n=== DATABASE READY ===");
          console.log("Employee 1 now has 3 projects:");
          console.log("  1. Platform Redesign (Ongoing)");
          console.log("  2. Data Pipeline (Planned)");
          console.log("  3. Mobile App v2 (Completed)");
          
          db.end(() => process.exit(0));
        });
      });
    });
  }
});
