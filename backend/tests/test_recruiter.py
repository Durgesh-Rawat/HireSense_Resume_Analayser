from conftest import JOB_BODY


def test_dashboard_counts_are_real(recruiter):
    d = recruiter.get("/api/recruiter/dashboard").json()
    assert d == {"totals": {"totalJobs": 0, "published": 0, "drafts": 0, "expired": 0}, "recentJobs": []}   # honest empty state
    recruiter.post("/api/jobs", json=JOB_BODY)
    recruiter.post("/api/jobs", json={**JOB_BODY, "title": "Draft Role", "isActive": False})
    recruiter.post("/api/jobs", json={**JOB_BODY, "title": "Old Role", "deadline": "2020-01-01"})
    d = recruiter.get("/api/recruiter/dashboard").json()
    assert d["totals"] == {"totalJobs": 3, "published": 2, "drafts": 1, "expired": 1}
    assert [j["title"] for j in d["recentJobs"]] == ["Old Role", "Draft Role", "Backend Engineer"]


def test_recruiter_job_list_filters(recruiter):
    recruiter.post("/api/jobs", json=JOB_BODY)
    recruiter.post("/api/jobs", json={**JOB_BODY, "title": "Draft Role", "isActive": False})
    assert recruiter.get("/api/recruiter/jobs").json()["total"] == 2
    assert recruiter.get("/api/recruiter/jobs", params={"isActive": "false"}).json()["items"][0]["title"] == "Draft Role"
    assert recruiter.get("/api/recruiter/jobs", params={"q": "backend"}).json()["total"] == 1


def test_company_profile_and_job_company_name(recruiter):
    assert recruiter.get("/api/recruiter/company").json()["name"] == "Acme Tech"
    r = recruiter.put("/api/recruiter/company", json={"name": "Acme Labs", "description": "We build things", "website": "https://acme.example", "location": "Pune"})
    assert r.status_code == 200 and r.json()["name"] == "Acme Labs"
    assert recruiter.post("/api/jobs", json=JOB_BODY).json()["companyName"] == "Acme Labs"


def test_logo_upload_validation(recruiter):
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 64
    lg = recruiter.post("/api/recruiter/company/logo", files={"file": ("logo.png", png, "image/png")})
    assert lg.status_code == 200 and lg.json()["url"].startswith("http://127.0.0.1:8000/media/")
    assert recruiter.get("/api/recruiter/company").json()["logoUrl"] == lg.json()["url"]
    assert recruiter.post("/api/recruiter/company/logo", files={"file": ("x.png", b"nope", "image/png")}).status_code == 400
    assert recruiter.post("/api/recruiter/company/logo", files={"file": ("x.svg", b"<svg/>", "image/svg+xml")}).status_code == 400
    assert recruiter.post("/api/recruiter/company/logo", files={"file": ("big.png", png + b"0" * (3 * 1024 * 1024), "image/png")}).status_code == 413


def test_contact_and_health(make_client):
    c = make_client()
    assert c.post("/api/contact", json={"name": "Visitor", "email": "v@example.com", "subject": "Hi", "message": "Hello there"}).status_code == 201
    assert c.post("/api/contact", json={"name": "V", "email": "bad", "subject": "", "message": ""}).status_code == 422
    assert c.get("/api/health").json() == {"status": "ok"}
