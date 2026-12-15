import os, json, sys, urllib.parse, urllib.request

def _dev_secret(name="CLERK_SECRET_KEY"):
    if os.environ.get(name):
        return os.environ[name]
    for line in open("/app/backend/.env"):
        if line.startswith(name + "="):
            return line.split("=", 1)[1].strip().strip('"')
    raise SystemExit("missing key")

SK = _dev_secret()
CLERK = "https://api.clerk.com/v1"


def bapi(path, body=None, method="POST"):
    req = urllib.request.Request(CLERK + path, data=json.dumps(body).encode() if body is not None else None, method=method,
                                 headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))


def get_user(email):
    found = bapi(f"/users?email_address={urllib.parse.quote(email)}", method="GET")
    if found:
        return found[0]
    return bapi("/users", {"email_address": [email], "first_name": "Test", "last_name": "Architect", "skip_password_checks": True, "password": "Test-pass-12345!"})


def token_for(email):
    user = get_user(email)
    session = bapi("/sessions", {"user_id": user["id"]})
    return user["id"], bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 3600})["jwt"]


if __name__ == "__main__":
    uid, tok = token_for(sys.argv[1] if len(sys.argv) > 1 else "soul+clerk_test@example.com")
    print(tok)
