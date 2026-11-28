import urllib.request
import urllib.parse
import json

def test_full_lifecycle():
    base = 'http://127.0.0.1:8000'
    
    # 1. Citizen submits complaint
    boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
    body_parts = [
        f'--{boundary}',
        'Content-Disposition: form-data; name="title"', '', 'Severe pothole crater on MG Road',
        f'--{boundary}',
        'Content-Disposition: form-data; name="description"', '', 'Deep crater formed after water logging causing vehicles to skid and risk accidents.',
        f'--{boundary}',
        'Content-Disposition: form-data; name="district"', '', 'Ernakulam',
        f'--{boundary}',
        'Content-Disposition: form-data; name="citizen_name"', '', 'Jane Doe',
        f'--{boundary}',
        'Content-Disposition: form-data; name="citizen_phone"', '', '9876543210',
        f'--{boundary}--', ''
    ]
    payload = '\r\n'.join(body_parts).encode('utf-8')
    req = urllib.request.Request(
        f'{base}/api/complaints',
        data=payload,
        headers={'Content-Type': f'multipart/form-data; boundary={boundary}'}
    )
    with urllib.request.urlopen(req) as resp:
        complaint = json.loads(resp.read().decode('utf-8'))
        code = complaint['complaint_code']
        print(f'[Step 1] Created Complaint {code}: status={complaint["status"]}, dept={complaint["department"]}, tx={complaint["blockchain_tx_hash"]}')

    # 2. Officer starts investigation
    in_prog_payload = urllib.parse.urlencode({
        'officer_name': 'Er. Rajesh Kumar',
        'notes': 'Road inspection crew dispatched to MG Road'
    }).encode('utf-8')
    req2 = urllib.request.Request(
        f'{base}/api/complaints/{code}/in-progress',
        data=in_prog_payload,
        headers={'Content-Type': 'application/x-www-form-urlencoded'}
    )
    with urllib.request.urlopen(req2) as resp:
        res2 = json.loads(resp.read().decode('utf-8'))
        print(f'[Step 2] In Progress: tx={res2["tx_hash"]}')

    # 3. Officer resolves complaint
    res_payload = urllib.parse.urlencode({
        'resolution_notes': 'Hot mix asphalt patching and roller compaction completed',
        'officer_name': 'Er. Rajesh Kumar'
    }).encode('utf-8')
    req3 = urllib.request.Request(
        f'{base}/api/complaints/{code}/resolve',
        data=res_payload,
        headers={'Content-Type': 'application/x-www-form-urlencoded'}
    )
    with urllib.request.urlopen(req3) as resp:
        res3 = json.loads(resp.read().decode('utf-8'))
        print(f'[Step 3] Resolved: tx={res3["tx_hash"]}, block={res3["block_number"]}')

    # 4. Citizen verifies and closes
    req4 = urllib.request.Request(
        f'{base}/api/complaints/{code}/verify',
        data=json.dumps({'satisfied': True, 'feedback_notes': 'Road is completely smooth now. Thank you!'}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req4) as resp:
        res4 = json.loads(resp.read().decode('utf-8'))
        print(f'[Step 4] Citizen Verified: {res4["message"]}')

    # 5. Verify Blockchain Audit Trail
    with urllib.request.urlopen(f'{base}/api/blockchain/verify/{code}') as resp:
        bc_proof = json.loads(resp.read().decode('utf-8'))
        print(f'[Step 5] Blockchain Verified: {bc_proof["is_verified"]}, Total ledger records: {len(bc_proof["audit_trail"])}')
        for idx, rec in enumerate(bc_proof['audit_trail']):
            print(f'   Record {idx+1}: [{rec["action"]}] by {rec["actor_role"]} ({rec["actor_name"]}) - TX: {rec["tx_hash"][:18]}...')

if __name__ == '__main__':
    test_full_lifecycle()
