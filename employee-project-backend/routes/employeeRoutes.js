const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const JWT_SECRET = "proassign_secret";

const uploadDir = path.join(__dirname, "..", "uploads", "project-files");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${timestamp}_${safeName}`);
  }
});

const upload = multer({ storage });


/* ==========================
EMPLOYEE LOGIN
========================== */

router.post("/login", (req, res) => {

const { email, password } = req.body;

const sql = `
SELECT 
e.employee_id,
e.name,
d.department_name AS department,
e.designation
FROM employee e
JOIN department d 
ON e.department_id = d.department_id
WHERE e.email = ? AND e.password = SHA2(CONCAT(?, e.salt), 256)
`;

db.query(sql,[email,password],(err,result)=>{

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

if(result.length === 0){
  return res.status(401).json({message:"Invalid employee credentials"});
}

const employee = result[0];

const token = jwt.sign(
{
id: employee.employee_id,
role: "employee"
},
JWT_SECRET,
{ expiresIn: "1h" }
);

res.json({
message:"Employee login successful",
token,
role:"employee",
employee
});

});

});


/* ==========================
GET ALL EMPLOYEES
========================== */

router.get("/", authMiddleware, (req,res)=>{

const sql = `
SELECT 
e.employee_id,
e.name,
e.email,
d.department_name AS department,
e.designation,
e.experience_years,
e.availability_status
FROM employee e
JOIN department d
ON e.department_id = d.department_id
`;

db.query(sql,(err,result)=>{

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

res.json(result);

});

});


/* ==========================
ADD NEW EMPLOYEE
========================== */

router.post("/", authMiddleware, (req,res)=>{

const {
name,
email,
password,
phone,
department_id,
designation,
experience_years,
availability_status
} = req.body;

const salt = crypto.randomBytes(16).toString('hex');

const sql = `
INSERT INTO employee
(name,email,password,salt,phone,department_id,designation,experience_years,availability_status)
VALUES (?,?,SHA2(CONCAT(?, ?), 256),?,?,?,?,?,?)
`;

db.query(sql,[
name,
email,
password,
salt,
salt,
phone,
department_id,
designation,
experience_years,
availability_status
],(err,result)=>{

if(err){
console.log("Employee insert error:",err);
return res.status(500).json({message:"Insert failed"});
}

res.json({message:"Employee added successfully"});

});

});


/* ==========================
GET EMPLOYEE PROFILE
========================== */

router.get("/profile/:id", authMiddleware, (req,res)=>{

const id = req.params.id;

const sql = `
SELECT 
e.name,
e.email,
d.department_name AS department,
e.designation,
e.experience_years,
e.availability_status
FROM employee e
JOIN department d
ON e.department_id = d.department_id
WHERE e.employee_id = ?
`;

db.query(sql,[id],(err,result)=>{

if(err){
return res.status(500).json({message:"Database error"});
}

res.json(result[0]);

});

});


/* ==========================
EMPLOYEES PER DEPARTMENT
(for dashboard chart)
========================== */

router.get("/department-stats",(req,res)=>{

const sql = `
SELECT 
d.department_name AS department,
COUNT(e.employee_id) AS total
FROM department d
LEFT JOIN employee e
ON d.department_id = e.department_id
GROUP BY d.department_name
`;

db.query(sql,(err,result)=>{

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

res.json(result);

});

});

router.get("/projects/my", authMiddleware, (req, res) => {

const employeeId = req.user.id;

console.log(`[DEBUG] Fetching projects for employee_id: ${employeeId}`);

const sql = `
SELECT 
p.project_id,
p.project_name,
p.project_description,
p.start_date,
p.end_date,
p.project_status,
a.role_in_project
FROM allocation a
JOIN project p
ON a.project_id = p.project_id
WHERE a.employee_id = ?
`;

db.query(sql, [employeeId], (err, result) => {

if (err) {
console.log(err);
return res.status(500).json({ message: "Database error" });
}

console.log(`[DEBUG] Found ${result.length} projects for employee_id ${employeeId}:`, result);

res.json(result);

});

});

router.patch("/projects/:projectId/status", authMiddleware, (req, res) => {

const employeeId = req.user.id;
const projectId = req.params.projectId;
const projectStatus = req.body.status || req.body.project_status;

if(!projectStatus){
  return res.status(400).json({message:"Project status is required"});
}

const checkSql = `
SELECT * FROM allocation
WHERE employee_id = ? AND project_id = ?
`;

db.query(checkSql, [employeeId, projectId], (err, rows) => {

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

if(rows.length === 0){
  return res.status(403).json({message:"Not authorized to update this project"});
}

const updateSql = `
UPDATE project
SET project_status = ?
WHERE project_id = ?
`;

db.query(updateSql, [projectStatus, projectId], (err, result) => {

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

if(result.affectedRows === 0){
  return res.status(404).json({message:"Project not found"});
}

res.json({message:"Project status updated successfully"});

});

});

});

router.get("/projects/files", authMiddleware, (req, res) => {

const employeeId = req.user.id;

const sql = `
SELECT project_file_id AS file_id,
       project_id,
       original_name,
       stored_name,
       uploaded_at
FROM project_files
WHERE employee_id = ?
ORDER BY uploaded_at DESC
`;

db.query(sql, [employeeId], (err, result) => {

if(err){
console.log(err);
return res.status(500).json({message:"Database error"});
}

const files = result.map(row => ({
  file_id: row.file_id,
  project_id: row.project_id,
  original_name: row.original_name,
  file_url: `/uploads/project-files/${row.stored_name}`,
  uploaded_at: row.uploaded_at
}));

res.json(files);

});

});

router.post("/projects/:projectId/files", authMiddleware, upload.single("file"), (req, res) => {

const employeeId = req.user.id;
const projectId = req.params.projectId;

if(!req.file){
  return res.status(400).json({message:"File is required"});
}

const checkSql = `
SELECT p.project_status
FROM allocation a
JOIN project p ON a.project_id = p.project_id
WHERE a.employee_id = ? AND a.project_id = ?
`;

db.query(checkSql, [employeeId, projectId], (err, rows) => {

  if(err){
    console.log(err);
    return res.status(500).json({message:"Database error"});
  }

  if(rows.length === 0){
    return res.status(403).json({message:"Not authorized to upload files for this project"});
  }

  if(rows[0].project_status !== "Completed"){
    return res.status(403).json({message:"Project must be completed before submitting files"});
  }

  const insertSql = `
  INSERT INTO project_files (employee_id, project_id, original_name, stored_name)
  VALUES (?, ?, ?, ?)
  `;

  db.query(insertSql, [employeeId, projectId, req.file.originalname, req.file.filename], (err, result) => {

    if(err){
      console.log(err);
      return res.status(500).json({message:"Database error"});
    }

    res.json({message:"File uploaded successfully", file_url:`/uploads/project-files/${req.file.filename}`});

  });

});

});

/* ==========================
DELETE EMPLOYEE
========================== */

router.delete("/:id", authMiddleware, (req, res) => {
  const empId = req.params.id;
  db.query("DELETE FROM project_files WHERE employee_id = ?", [empId], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });
    db.query("DELETE FROM allocation WHERE employee_id = ?", [empId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });
      db.query("DELETE FROM employee_skill WHERE employee_id = ?", [empId], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        db.query("DELETE FROM employee WHERE employee_id = ?", [empId], (err) => {
          if (err) return res.status(500).json({ message: "Database error" });
          res.json({ message: "Employee removed successfully" });
        });
      });
    });
  });
});

/* ==========================
CHANGE PASSWORD
========================== */
router.patch("/password", authMiddleware, (req, res) => {
  const employeeId = req.user.id;
  const { old_password, new_password } = req.body;
  if (!old_password || !new_password) {
    return res.status(400).json({ message: "Old and new passwords required" });
  }

  // 1. Check if old password matches
  const checkSql = "SELECT employee_id FROM employee WHERE employee_id = ? AND password = SHA2(CONCAT(?, salt), 256)";
  db.query(checkSql, [employeeId, old_password], (err, rows) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (rows.length === 0) {
      return res.status(401).json({ message: "Incorrect old password" });
    }

    const newSalt = crypto.randomBytes(16).toString('hex');
    
    // 2. Update with new hash and exact new salt
    const updateSql = "UPDATE employee SET password = SHA2(CONCAT(?, ?), 256), salt = ? WHERE employee_id = ?";
    db.query(updateSql, [new_password, newSalt, newSalt, employeeId], (err2, result) => {
      if (err2) {
        console.log(err2);
        return res.status(500).json({ message: "Database error during update" });
      }
      res.json({ message: "Password updated successfully" });
    });
  });
});

module.exports = router;