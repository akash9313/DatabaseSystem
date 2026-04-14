$loginUrl = "http://localhost:5000/employees/login"
$projectsUrl = "http://localhost:5000/employees/projects/my"

$loginBody = @{
    email = "akashuchachariya9313@gmail.com"
    password = "123456"
} | ConvertTo-Json

Write-Host "=== LOGIN REQUEST ===" -ForegroundColor Cyan
Write-Host "URL: $loginUrl"
Write-Host "Body: $loginBody"

$loginResponse = Invoke-RestMethod -Uri $loginUrl -Method POST -ContentType "application/json" -Body $loginBody

Write-Host "`n=== LOGIN RESPONSE ===" -ForegroundColor Green
Write-Host "Employee ID:" $loginResponse.employee.employee_id
Write-Host "Employee Name:" $loginResponse.employee.name
$token = $loginResponse.token

Write-Host "`n=== PROJECTS REQUEST ===" -ForegroundColor Cyan
Write-Host "URL: $projectsUrl"
Write-Host "Authorization: Bearer $($token.Substring(0, 30))..."

$projectsResponse = Invoke-RestMethod -Uri $projectsUrl -Method GET -Headers @{Authorization = "Bearer $token"} 

Write-Host "`n=== PROJECTS RESPONSE ===" -ForegroundColor Green
Write-Host "Number of projects: $($projectsResponse.Count)" 
Write-Host "`nProjects:"
$projectsResponse | ForEach-Object {
    Write-Host "  - $($_.project_name) ($($_.project_status)) - Role: $($_.role_in_project)" -ForegroundColor Yellow
}

if($projectsResponse.Count -eq 0) {
    Write-Host "`n[WARNING] No projects found! This is why fallback mock data is being used." -ForegroundColor Red
}
