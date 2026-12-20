"""주간 추천 진입 경로와 독립 실행 페이지를 검증한다."""

from fastapi.testclient import TestClient

from lotto.web.app import app


def test_weekly_page_entry_points():
    client = TestClient(app)
    url = "/static/weekly.html"
    for path in ("/", "/recommend"):
        response = client.get(path)
        assert response.status_code == 200
        assert f'href="{url}"' in response.text

    page = client.get(url)
    assert page.status_code == 200
    assert page.headers["content-type"].startswith("text/html")
    assert '<option value="5" selected>5게임</option>' in page.text
    assert "당첨을 보장하지" in page.text
