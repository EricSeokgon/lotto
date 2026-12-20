"""추첨 데이터가 없는 경우에도 조회 오류 없이 페이지 이동 상태를 표시한다."""

import re
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from lotto.web.app import app


@pytest.mark.parametrize("draws", [None, []], ids=["missing-file", "empty-file"])
def test_empty_draws_show_guidance_and_disabled_pagination(draws):
    with patch("lotto.web.routes.pages.get_draws", return_value=draws):
        response = TestClient(app).get("/collect")

    assert response.status_code == 200
    html = response.text
    assert "수집된 데이터가 없습니다." in html
    assert "총 0회" in html
    for button in ("first", "prev", "next", "last"):
        assert re.search(rf'<button id="btn-{button}"[^>]*\bdisabled\b', html)
    # 데이터 파일이 없는 경우 최초 자동 조회가 안내 문구를 503 오류로 덮어쓰지 않는다.
    assert "DOMContentLoaded', () => loadDraws(0)" not in html
