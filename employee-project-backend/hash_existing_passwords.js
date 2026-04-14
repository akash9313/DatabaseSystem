const db = require("./db");

console.log("Migrating Admin Passwords...");
db.query("UPDATE admin SET password = SHA2(password, 256)", (err) => {
  if (err) console.error(err);
  else console.log("Admin passwords hashed.");
  
  console.log("Migrating Employee Passwords...");
  db.query("UPDATE employee SET password = SHA2(password, 256)", (err) => {
    if (err) console.error(err);
    else console.log("Employee passwords hashed.");
    process.exit(0);
  });
});
