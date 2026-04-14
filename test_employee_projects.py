import requests
import json

API_URL = "http://localhost:5000"

# Employee 1 credentials (from tables.sql)
email = "akashuchachariya9313@gmail.com"
password = "123456"

# Login
login_res = requests.post(f"{API_URL}/employees/login", json={"email": email, "password": password})
print(f"[LOGIN] Status: {login_res.status_code}")
login_data = login_res.json()
print(f"[LOGIN] Response: {json.dumps(login_data, indent=2)}")

if login_res.status_code != 200:
    print("Login failed!")
    exit(1)

token = login_data.get("token")
employee_id = login_data.get("employee").get("employee_id")
print(f"\n[AUTH] Employee ID: {employee_id}")
print(f"[AUTH] Token: {token[:50]}...")

# Fetch projects
headers = {"Authorization": f"Bearer {token}"}
projects_res = requests.get(f"{API_URL}/employees/projects/my", headers=headers)
print(f"\n[PROJECTS] Status: {projects_res.status_code}")
projects_data = projects_res.json()
print(f"[PROJECTS] Response:")
print(json.dumps(projects_data, indent=2))

print(f"\n[SUMMARY] Employee {employee_id} has {len(projects_data)} projects allocated")
for project in projects_data:
    print(f"  - {project['project_name']} ({project['project_status']}) - Role: {project['role_in_project']}")
