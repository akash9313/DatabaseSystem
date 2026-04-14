import json
import urllib.request

url = 'http://localhost:5000/employees/login'
data = json.dumps({'email': 'akashuchachariya9313@gmail.com', 'password': '123456'}).encode()
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'}, method='POST')
with urllib.request.urlopen(req) as resp:
    login = json.loads(resp.read().decode())
print('login', resp.status, login)
if 'token' not in login:
    raise SystemExit('no token')
token = login['token']
url2 = 'http://localhost:5000/employees/projects/1/status'
data2 = json.dumps({'status': 'Completed'}).encode()
req2 = urllib.request.Request(url2, data=data2, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token}, method='PATCH')
with urllib.request.urlopen(req2) as resp2:
    patch = resp2.read().decode()
print('patch', resp2.status, patch)
