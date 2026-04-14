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
  console.log("Connected to database\n");
  
  // List all projects
  console.log("=== ALL PROJECTS ===");
  db.query("SELECT * FROM project", (err, projects) => {
    if (err) console.log(err);
    else {
      projects.forEach(p => {
        console.log(`ID: ${p.project_id} | ${p.project_name} (${p.project_status})`);
      });
    }
    
    // List all allocations
    console.log("\n=== ALL ALLOCATIONS ===");
    db.query("SELECT * FROM allocation ORDER BY employee_id", (err, allocations) => {
      if (err) console.log(err);
      else {
        allocations.forEach(a => {
          console.log(`Employee ${a.employee_id} → Project ${a.project_id} (${a.role_in_project})`);
        });
      }
      
      db.end(() => process.exit(0));
    });
  });
});
