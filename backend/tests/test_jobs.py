from conftest import JOB_BODY, register


def test_create_publish_and_appear_publicly(recruiter, make_client):
    anon = make_client()
    assert anon.get("/api/jobs").json() == {"items": [], "total": 0, "page": 1, "pageSize": 10}   # empty state, no fake data
    r = recruiter.post("/api/jobs", json=JOB_BODY)
    assert r.status_code == 201, r.text
    job = r.json()
    assert job["companyName"] == "Acme Tech" and job["isActive"] is True and job["deadline"] == "2099-12-31" and job["requiredSkills"] == ["Python", "FastAPI", "PostgreSQL"]
    listing = anon.get("/api/jobs").json()
    assert listing["total"] == 1 and listing["items"][0]["id"] == job["id"]
    assert anon.get(f"/api/jobs/{job['id']}").json()["title"] == "Backend Engineer"


def test_draft_is_hidden_until_published(recruiter, make_client):
    anon = make_client()
    job = recruiter.post("/api/jobs", json={**JOB_BODY, "isActive": False}).json()
    assert job["isActive"] is False
    assert anon.get("/api/jobs").json()["total"] == 0 and anon.get(f"/api/jobs/{job['id']}").status_code == 404
    assert recruiter.get(f"/api/jobs/{job['id']}").status_code == 200            # the owner can still open the draft
    assert recruiter.patch(f"/api/jobs/{job['id']}/active", json={"isActive": True}).json()["isActive"] is True
    assert anon.get("/api/jobs").json()["total"] == 1


def test_data_persists_across_sessions(recruiter, make_client):
    recruiter.post("/api/jobs", json=JOB_BODY)
    fresh = make_client()
    assert fresh.post("/api/auth/login", json={"email": "rec@example.com", "password": "Passw0rd!x"}).status_code == 200
    assert fresh.get("/api/recruiter/jobs").json()["total"] == 1


def test_accepts_iso_timestamp_deadline(recruiter):
    r = recruiter.post("/api/jobs", json={**JOB_BODY, "deadline": "2099-12-31T18:29:00.000Z"})
    assert r.status_code == 201 and r.json()["deadline"] == "2099-12-31"
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "deadline": "not-a-date"}).status_code == 422


def test_edit_delete_and_ownership(recruiter, make_client):
    jid = recruiter.post("/api/jobs", json=JOB_BODY).json()["id"]
    other = make_client(); register(other, "r2@example.com", company="Other Co")
    assert other.put(f"/api/jobs/{jid}", json=JOB_BODY).status_code == 404
    assert other.delete(f"/api/jobs/{jid}").status_code == 404
    assert other.patch(f"/api/jobs/{jid}/active", json={"isActive": False}).status_code == 404
    assert other.get("/api/recruiter/jobs").json()["total"] == 0
    upd = recruiter.put(f"/api/jobs/{jid}", json={**JOB_BODY, "title": "Senior Backend Engineer", "isActive": False})
    assert upd.status_code == 200 and upd.json()["title"] == "Senior Backend Engineer" and upd.json()["isActive"] is False
    assert recruiter.delete(f"/api/jobs/{jid}").status_code == 204
    assert recruiter.get(f"/api/jobs/{jid}").status_code == 404


def test_validation(recruiter, make_client):
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "title": "x"}).status_code == 422
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "description": "too short"}).status_code == 422
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "salaryMin": 10, "salaryMax": 5}).status_code == 422
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "employmentType": "BOGUS"}).status_code == 422
    assert make_client().post("/api/jobs", json=JOB_BODY).status_code == 401


def test_listing_filters_sorting_pagination(recruiter, make_client):
    for t, loc, et, lvl, sk, sal in [("React Developer", "Remote", "REMOTE", "MID", ["React"], 1001000), ("Python Developer", "Pune", "FULL_TIME", "JUNIOR", ["Python"], 1002000),
                                     ("Data Intern", "Delhi", "INTERNSHIP", "FRESHER", ["SQL"], 1003000)]:
        assert recruiter.post("/api/jobs", json={**JOB_BODY, "title": t, "location": loc, "employmentType": et, "experienceLevel": lvl, "requiredSkills": sk, "salaryMax": sal}).status_code == 201
    a = make_client()
    page = a.get("/api/jobs", params={"page": 1, "pageSize": 2}).json()
    assert set(page) == {"items", "total", "page", "pageSize"} and page["total"] == 3 and len(page["items"]) == 2 and page["items"][0]["title"] == "Data Intern"
    assert a.get("/api/jobs", params={"q": "intern"}).json()["total"] == 1
    assert a.get("/api/jobs", params={"employmentType": "REMOTE"}).json()["items"][0]["title"] == "React Developer"
    assert a.get("/api/jobs", params={"skills": ["react", "sql"]}).json()["total"] == 2
    assert a.get("/api/jobs", params={"location": "pun"}).json()["total"] == 1
    assert a.get("/api/jobs", params={"sort": "salary_high"}).json()["items"][0]["title"] == "Data Intern"
    assert a.get("/api/jobs", params={"employmentType": "BOGUS"}).status_code == 422
    assert a.get("/api/jobs", params={"pageSize": 1000}).status_code == 422


def test_expired_deadline_not_listed(recruiter, make_client):
    assert recruiter.post("/api/jobs", json={**JOB_BODY, "deadline": "2020-01-01"}).status_code == 201
    assert make_client().get("/api/jobs").json()["total"] == 0
    assert recruiter.get("/api/recruiter/jobs").json()["total"] == 1
