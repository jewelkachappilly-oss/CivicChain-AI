import urllib.request
import urllib.parse
import json

base = 'http://127.0.0.1:8000'

def post_json(url, data):
    req = urllib.request.Request(url, data=json.dumps(data).encode(), headers={'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req).read().decode())

def post_form(url, data):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(data).encode())
    return json.loads(urllib.request.urlopen(req).read().decode())

def get_json(url):
    return json.loads(urllib.request.urlopen(url).read().decode())

print('=== 1. Citizen Forgot Password & Gmail Redirect Flow ===')
forgot = post_json(f'{base}/api/auth/citizen-forgot-password', {'identifier': '7902598059'})
print('Reset Link Dispatched:', forgot['message'])

# Fetch email from recent emails
recent_emails = get_json(f'{base}/api/notifications/recent-emails?limit=1')
latest_email = recent_emails[0]
print('Email Sent To:', latest_email['to'])
print('Email Subject:', latest_email['subject'])
print('Includes Direct Reset URL?:', 'http://localhost:5173/?view=forgot-password' in latest_email['text_body'])

code = forgot['reset_code']
valid = get_json(f'{base}/api/auth/citizen-validate-reset-link?code={code}&ident=7902598059')
print('Link Validated on Redirect:', valid['valid'], '| Citizen:', valid['citizen_name'])

reset = post_json(f'{base}/api/auth/citizen-reset-password', {
    'identifier': '7902598059',
    'reset_code': code,
    'new_password': 'FinalPassword2026!'
})
print('Password Updated & Auto-LoggedIn:', reset['success'], '| User:', reset['user_info']['name'])

login = post_json(f'{base}/api/auth/login-citizen-password', {
    'identifier': '7902598059',
    'password': 'FinalPassword2026!'
})
print('Password Login Verified:', login['role'], '| ID:', login['user_info']['id'])

print('\n=== 2. Four Lifecycle Email Milestones ===')
c = post_form(f'{base}/api/complaints', {
    'title': 'Broken Water Pipeline Leakage at Aluva',
    'description': 'Continuous high pressure drinking water leakage flooding main road.',
    'department': 'Water Authority',
    'priority': 'Urgent',
    'district': 'Ernakulam',
    'address': 'Near Aluva Railway Station, Ernakulam',
    'citizen_name': 'jewel kj',
    'citizen_phone': '7902598059',
    'citizen_id': 11
})
comp_code = c['complaint_code']
print('1. Submitted Email Sent for:', comp_code)

c2 = post_form(f'{base}/api/complaints/{comp_code}/accept', {'officer_id': 'WA-201', 'officer_name': 'Er. Anitha Nair'})
print('2. Problem Assigned Email Sent to Officer:', c2['message'])

c3 = post_form(f'{base}/api/complaints/{comp_code}/in-progress', {'officer_name': 'Er. Anitha Nair', 'notes': 'Emergency repair team isolated pipe segment.'})
print('3. In-Progress Email Sent:', c3['message'])

c4 = post_form(f'{base}/api/complaints/{comp_code}/resolve', {'officer_name': 'Er. Anitha Nair', 'resolution_notes': 'Pipeline replaced with new ductile iron pipe and pressure tested.'})
print('4. Resolved Email Sent:', c4['message'])

all_emails = get_json(f'{base}/api/notifications/recent-emails?limit=5')
print('\n=== LATEST 5 DISPATCHED EMAILS IN AUDIT LOG ===')
for idx, m in enumerate(all_emails):
    print(f"[{idx+1}] To: {m['to']} | Subject: {m['subject']}")
