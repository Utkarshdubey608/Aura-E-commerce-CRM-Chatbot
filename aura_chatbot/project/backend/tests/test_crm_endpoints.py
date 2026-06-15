import os
import pytest
from main import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client


def test_save_lead_missing_fields(client):
    resp = client.post('/save-lead', json={})
    assert resp.status_code == 400


def test_add_reminder_missing_fields(client):
    resp = client.post('/add-reminder', json={})
    assert resp.status_code == 400

