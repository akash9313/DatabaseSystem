const db = require("./db");
const crypto = require("crypto");

console.log("Rolling over database to salted passwords...");

const alterAdmin = "ALTER TABLE admin ADD COLUMN salt VARCHAR(64) DEFAULT ''";
const alterEmployee = "ALTER TABLE employee ADD COLUMN salt VARCHAR(64) DEFAULT ''";

db.query(alterAdmin, (err) => {
  if (err && err.code !== 'ER_DUP_FIELDNAME') console.error("Admin alter error:", err.message);

  db.query(alterEmployee, (err2) => {
    if (err2 && err2.code !== 'ER_DUP_FIELDNAME') console.error("Employee alter error:", err2.message);

    console.log("Tables structure updated to include 'salt'.");

    // Process Admins
    db.query("SELECT admin_id, password FROM admin", (err3, admins) => {
      if (!err3 && admins) {
        admins.forEach(admin => {
          // Check if it's the known hash for 'admin@123'
          if (admin.password === '7676aaafb027c825bd9abab78b234070e702752f625b752e55e55b48e607e358') {
            const salt = crypto.randomBytes(16).toString('hex');
            db.query(
              "UPDATE admin SET password = SHA2(CONCAT('admin@123', ?), 256), salt = ? WHERE admin_id = ?",
              [salt, salt, admin.admin_id],
              (updateErr) => { 
                 if (updateErr) console.error("Admin update error:", updateErr.message);
                 else console.log(`Admin ${admin.admin_id} salted.`); 
              }
            );
          }
        });
      }
    });

    // Process Employees
    db.query("SELECT employee_id, password FROM employee", (err4, employees) => {
      if (!err4 && employees) {
        employees.forEach(emp => {
          // Check if it's the known hash for '123456'
          if (emp.password === '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92') {
            const salt = crypto.randomBytes(16).toString('hex');
            db.query(
              "UPDATE employee SET password = SHA2(CONCAT('123456', ?), 256), salt = ? WHERE employee_id = ?",
              [salt, salt, emp.employee_id],
              (updateErr) => { 
                if (updateErr) console.error("Employee update error:", updateErr.message);
                else console.log(`Employee ${emp.employee_id} salted.`); 
              }
            );
          }
        });

        console.log("Salting initialized for default passwords. Custom passwords kept intact via empty salt fallback matching older hashes.");
        setTimeout(() => {
          console.log("Roll over complete.");
          process.exit(0);
        }, 1500);
      }
    });
  });
});
