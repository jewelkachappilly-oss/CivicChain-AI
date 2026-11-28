import urllib.request
import json
from urllib.parse import urlparse, parse_qs

base = 'http://127.0.0.1:8000'

# 1. Request password reset for citizen with phone 7902598059 (kjjewelkj@gmail.com)
req = urllib.request.Request(
    f'{base}/api/auth/citizen-forgot-password',
    data=json.dumps({'identifier': '7902598059'}).encode(),
    headers={'Content-Type': 'application/json'}
)
res = json.loads(urllib.request.urlopen(req).read().decode())
print('Forgot Password API Response:', res)

# 2. Get latest email dispatch
emails = json.loads(urllib.request.urlopen(f'{base}/api/notifications/recent-emails?limit=1').read().decode())
latest = emails[0]
print('Latest Dispatched Email Subject:', latest['subject'])
print('Latest Dispatched Email To:', latest['to'])
print('Contains Reset Button in HTML?:', 'CLICK HERE TO RESET PASSWORD' in latest['html_body'])

# Extract reset URL from text body
lines = latest['text_body'].split('\n')
reset_urls = [line.strip() for line in lines if line.strip().startswith('http')]
print('Generated Reset URL in Email:', reset_urls[0] if reset_urls else 'Not found')

if reset_urls:
    reset_url = reset_urls[0]
    parsed = urlparse(reset_url)
    qs = parse_qs(parsed.query)
    code = qs['code'][0]
    ident = qs['ident'][0]

    val_url = f'{base}/api/auth/citizen-validate-reset-link?code={code}&ident={ident}'
    val_res = json.loads(urllib.request.urlopen(val_url).read().decode())
    print('Validate Reset Link Result:', val_res)

    # Now simulate citizen submitting new password from that redirected page
    reset_req = urllib.request.Request(
        f'{base}/api/auth/citizen-reset-password',
        data=json.dumps({
            'identifier': ident,
            'reset_code': code,
            'new_password': 'CitizenNewPassword2026!'
        }).encode(),
        headers={'Content-Type': 'application/json'}
    )
    reset_res = json.loads(urllib.request.urlopen(reset_req).read().decode())
    print('Password Reset Result:', reset_res.get('success'), 'Message:', reset_res.get('message'))
    print('Citizen Name:', reset_res.get('user_info', {}).get('name'))
