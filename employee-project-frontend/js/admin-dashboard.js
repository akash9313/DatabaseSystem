const API = "http://localhost:5000";
const token = localStorage.getItem("token");

/* ======================
Check Login
====================== */

if (!token) {
  window.location.href = "../index.html";
}

/* ======================
Logout
====================== */

function logout() {
  localStorage.removeItem("token");
  window.location.href = "../index.html";
}

window.logout = logout;

/* ======================
Section Switch
====================== */

async function showSection(id){

document.querySelectorAll(".section").forEach(sec=>{
sec.style.display="none";
});

const section = document.getElementById(id);
if(section) section.style.display="block";

/* Destroy charts when leaving dashboard */
if(id !== "dashboard"){
destroyCharts();
}

/* Load section data */

if(id === "dashboard") loadDashboard();
if(id === "employees") loadEmployees();
if(id === "skills") loadSkills();
if(id === "employeeSkills") loadEmployeeSkills();
if(id === "projects") loadProjects();
if(id === "allocation"){
await loadAllocations();
await loadEmployeeDropdown();
await loadProjectDropdown();
}

}

window.showSection = showSection;

/* ======================
Charts Variables
====================== */

let departmentChart = null;
let projectChart = null;

/* ======================
Load Dashboard Stats
====================== */

async function loadDashboard(){

/* Employees */

const empRes = await fetch(API + "/employees",{
headers:{ Authorization:"Bearer " + token }
});
const employees = await empRes.json();

document.getElementById("empCount").innerText = employees.length;


/* Skills */

const skillRes = await fetch(API + "/skills",{
headers:{ Authorization:"Bearer " + token }
});
const skills = await skillRes.json();

document.getElementById("skillCount").innerText = skills.length;


/* Projects */

const projectRes = await fetch(API + "/projects",{
headers:{ Authorization:"Bearer " + token }
});
const projects = await projectRes.json();

document.getElementById("projectCount").innerText = projects.length;


/* Allocations */

const allocRes = await fetch(API + "/allocation",{
headers:{ Authorization:"Bearer " + token }
});
const allocations = await allocRes.json();

document.getElementById("allocationCount").innerText = allocations.length;


/* Charts */

loadDepartmentChart();
loadProjectChart();

}

/* ======================
Department Chart
====================== */

function loadDepartmentChart(){

const ctx = document.getElementById("departmentChart");
if(!ctx) return;

if(departmentChart) departmentChart.destroy();

departmentChart = new Chart(ctx,{
type:"bar",
data:{
labels:["HR","IT","Finance","Marketing"],
datasets:[{
label:"Employees",
data:[12,19,8,10],
backgroundColor:[
"#38bdf8",
"#6366f1",
"#10b981",
"#f59e0b"
]
}]
},
options:{
animation:{duration:2000},
plugins:{legend:{display:false}}
}
});

}

/* ======================
Load Employees
====================== */

async function loadEmployees() {

  try {

    const res = await fetch(API + "/employees", {
      headers: {
        Authorization: "Bearer " + token
      }
    });

    const data = await res.json();

    const table = document.getElementById("employeeTable");
    if (!table) return;

    table.innerHTML = "";

    data.forEach(emp => {

      table.innerHTML += `
      <tr>
        <td>${emp.employee_id}</td>
        <td>${emp.name}</td>
        <td>${emp.email}</td>
        <td>${emp.department}</td>
        <td>${emp.designation}</td>
        <td>${emp.experience_years ?? 0} yrs</td>
        <td>${emp.availability_status ?? '-'}</td>
      </tr>
      `;

    });

    const count = document.getElementById("empCount");
    if (count) count.innerText = data.length;

  } catch (err) {

    alert("Session expired. Please login again");
    logout();

  }
}

/* ======================
Add Employee
====================== */

document.addEventListener("DOMContentLoaded", () => {

  const employeeForm = document.getElementById("employeeForm");

  if (employeeForm) {

    employeeForm.addEventListener("submit", async function (e) {

      e.preventDefault();

      const employee = {

        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        phone: document.getElementById("phone").value,
        department_id: document.getElementById("department_id").value,
        designation: document.getElementById("designation").value,
        experience_years: document.getElementById("experience").value,
        availability_status: document.getElementById("status").value

      };

      const res = await fetch(API + "/employees", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },

        body: JSON.stringify(employee)

      });

      const data = await res.json();

      alert(data.message);

      employeeForm.reset();

      loadEmployees();

    });

  }

});

/* ======================
Load Skills
====================== */

async function loadSkills() {

  const res = await fetch(API + "/skills", {
    headers: {
      Authorization: "Bearer " + token
    }
  });

  const data = await res.json();

  const table = document.getElementById("skillTable");
  if (!table) return;

  table.innerHTML = "";

  data.forEach(skill => {

    table.innerHTML += `
    <tr>
      <td>${skill.skill_id}</td>
      <td>${skill.skill_name}</td>
      <td>${skill.skill_category}</td>
    </tr>
    `;

  });

}

/* ======================
Add Skill
====================== */

document.addEventListener("DOMContentLoaded", function () {

const skillForm = document.getElementById("skillForm");

if (skillForm) {

skillForm.addEventListener("submit", async function(e){

e.preventDefault();

try{

const skill = {

skill_name: document.getElementById("skill_name").value,
skill_category: document.getElementById("skill_category").value,
description: document.getElementById("skill_description").value

};

const res = await fetch(API + "/skills",{

method:"POST",

headers:{
"Content-Type":"application/json",
Authorization:"Bearer " + token
},

body: JSON.stringify(skill)

});

const data = await res.json();

alert(data.message || "Skill Added Successfully");

skillForm.reset();

loadSkills();

}catch(err){

console.log(err);
alert("Error adding skill");

}

});

}

});

/* ======================
Load Employee Skills
====================== */

async function loadEmployeeSkills() {

  const res = await fetch(API + "/employee-skills", {
    headers: {
      Authorization: "Bearer " + token
    }
  });

  const data = await res.json();

  const table = document.getElementById("employeeSkillTable");
  if (!table) return;

  table.innerHTML = "";

  data.forEach(row => {

    table.innerHTML += `
    <tr>
      <td>${row.name}</td>
      <td>${row.skill_name}</td>
      <td>${row.proficiency_level}</td>
      <td>${row.years_of_experience}</td>
    </tr>
    `;

  });

}

/* ======================
Load Projects
====================== */

async function loadProjects(){

const res = await fetch(API + "/projects",{
headers:{
Authorization:"Bearer " + token
}
});

const data = await res.json();

const table = document.getElementById("projectTable");
if(!table) return;

table.innerHTML="";

data.forEach(project=>{

table.innerHTML += `
<tr>
<td>${project.project_id}</td>
<td>${project.project_name}</td>
<td>${project.project_status}</td>
<td>${project.start_date}</td>
<td>${project.end_date}</td>
</tr>
`;

});

document.getElementById("projectCount").innerText = data.length;

}

/* ======================
Load Project Chart
====================== */

async function loadProjectChart(){

const res = await fetch(API + "/projects/status-stats");
const data = await res.json();

const labels = data.map(p => p.project_status);
const values = data.map(p => p.total);

const ctx = document.getElementById("projectStatusChart");
if(!ctx) return;

if(projectChart) projectChart.destroy();

projectChart = new Chart(ctx,{
type:"pie",
data:{
labels:labels,
datasets:[{
data:values,
backgroundColor:[
"#38bdf8",
"#22c55e",
"#f59e0b"
]
}]
}
});

}

/* ======================
Destroy Charts
====================== */

function destroyCharts(){

if(departmentChart){
departmentChart.destroy();
departmentChart = null;
}

if(projectChart){
projectChart.destroy();
projectChart = null;
}

}

/* ======================
Initial Load
====================== */

window.onload = () => {
showSection("dashboard");
};