import uuid
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select

from database.models.models import (
    BookingStatus,
    PsychologistStatus,
    Review,
)

CREATE = "/api/reviews"


def list_url(psychologist_id) -> str:
    return f"/api/psychologists/{psychologist_id}/reviews"


async def test_create_review(
    client, client_user, client_headers, review_payload, fetch
):
    response = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert response.status_code == 201
    body = response.json()
    assert body["booking_id"] == review_payload["booking_id"]
    assert body["psychologist_id"] == review_payload["psychologist_id"]
    assert body["rating"] == 5
    assert body["review_text"] == review_payload["review_text"]
    assert body["review_text_eng"] is None
    assert body["client"] == {"name": client_user.name, "avatar_url": None}
    assert body["created_at"]

    saved = await fetch(select(Review))
    assert len(saved) == 1
    assert saved[0].client_id == client_user.id


async def test_create_review_in_english_only(client, client_headers, review_payload):
    review_payload["review_text"] = ""
    review_payload["review_text_eng"] = "  A very helpful session, thanks.  "

    response = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert response.status_code == 201
    assert response.json()["review_text"] is None
    assert response.json()["review_text_eng"] == "A very helpful session, thanks."


async def test_create_review_requires_authorization(client, review_payload):
    response = await client.post(CREATE, json=review_payload)

    assert response.status_code == 401


async def test_create_review_forbidden_for_psychologist(
    client, psychologist_headers, review_payload
):
    response = await client.post(
        CREATE, json=review_payload, headers=psychologist_headers
    )

    assert response.status_code == 403


async def test_create_review_on_behalf_of_another_client(
    client, client_headers, review_payload, other_client
):
    review_payload["client_id"] = str(other_client.id)

    response = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert response.status_code == 403
    assert response.json()["code"] == "REVIEW_CLIENT_MISMATCH"


async def test_create_review_unknown_booking(client, client_headers, review_payload):
    review_payload["booking_id"] = str(uuid.uuid4())

    response = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert response.status_code == 404
    assert response.json()["code"] == "BOOKING_NOT_FOUND"


async def test_create_review_for_foreign_booking(
    client, other_client, auth_headers, review_payload
):
    review_payload["client_id"] = str(other_client.id)

    response = await client.post(
        CREATE, json=review_payload, headers=auth_headers(other_client)
    )

    assert response.status_code == 404
    assert response.json()["code"] == "BOOKING_NOT_FOUND"


async def test_create_review_psychologist_does_not_match_booking(
    client, client_headers, review_payload, make_psychologist
):
    another = await make_psychologist()
    review_payload["psychologist_id"] = str(another.psychologist_id)

    response = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert response.status_code == 404
    assert response.json()["code"] == "BOOKING_NOT_FOUND"


@pytest.mark.parametrize(
    "booking_status",
    [s for s in BookingStatus if s != BookingStatus.COMPLETED],
)
async def test_create_review_session_not_completed(
    client, client_user, client_headers, psychologist, make_booking, booking_status
):
    booking = await make_booking(client_user, psychologist, status=booking_status)
    payload = {
        "booking_id": str(booking.id),
        "client_id": str(client_user.id),
        "psychologist_id": str(psychologist.psychologist_id),
        "rating": 5,
        "review_text": "Дуже корисна сесія, дякую.",
    }

    response = await client.post(CREATE, json=payload, headers=client_headers)

    assert response.status_code == 409
    assert response.json()["code"] == "REVIEW_SESSION_NOT_COMPLETED"


async def test_create_review_twice(client, client_headers, review_payload, fetch):
    first = await client.post(CREATE, json=review_payload, headers=client_headers)
    second = await client.post(CREATE, json=review_payload, headers=client_headers)

    assert first.status_code == 201
    assert second.status_code == 409
    assert second.json()["code"] == "REVIEW_ALREADY_EXISTS"
    assert len(await fetch(select(Review))) == 1


@pytest.mark.parametrize(
    "changes",
    [
        {"rating": 0},
        {"rating": 6},
        {"review_text": None},
        {"review_text": "Коротко"},
        {"review_text": "а" * 1001},
        {"review_text": "Only latin letters here."},
        {"review_text_eng": "Тільки кирилиця у відгуку."},
    ],
)
async def test_create_review_invalid_data(
    client, client_headers, review_payload, changes
):
    response = await client.post(
        CREATE, json={**review_payload, **changes}, headers=client_headers
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


async def test_list_reviews_only_of_psychologist_newest_first(
    client, client_user, make_psychologist, make_review
):
    target = await make_psychologist()
    another = await make_psychologist()
    now = datetime.now(timezone.utc)
    await make_review(
        client_user, target,
        review_text="Старий відгук про сесію.", created_at=now - timedelta(days=2),
    )
    await make_review(
        client_user, target,
        review_text="Новий відгук про сесію.", created_at=now - timedelta(days=1),
    )
    await make_review(client_user, another)

    response = await client.get(list_url(target.psychologist_id))

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert [item["review_text"] for item in body["items"]] == [
        "Новий відгук про сесію.",
        "Старий відгук про сесію.",
    ]
    assert "client_id" not in body["items"][0]
    assert "booking_id" not in body["items"][0]


async def test_list_reviews_pagination(
    client, client_user, psychologist, make_review
):
    for _ in range(7):
        await make_review(client_user, psychologist)
    url = list_url(psychologist.psychologist_id)

    default = await client.get(url)
    last_page = await client.get(url, params={"limit": 5, "offset": 5})

    assert len(default.json()["items"]) == 5
    assert default.json()["total"] == 7
    assert len(last_page.json()["items"]) == 2


@pytest.mark.parametrize(
    "lang, expected",
    [
        ("uk", "Дуже корисна сесія, дякую."),
        ("en", "A very helpful session, thanks."),
    ],
)
async def test_list_reviews_language(
    client, client_user, psychologist, make_review, lang, expected
):
    await make_review(client_user, psychologist)

    response = await client.get(
        list_url(psychologist.psychologist_id), params={"lang": lang}
    )

    assert response.json()["items"][0]["review_text"] == expected


async def test_list_reviews_falls_back_to_other_language(
    client, client_user, psychologist, make_review
):
    await make_review(client_user, psychologist, review_text_eng=None)

    response = await client.get(
        list_url(psychologist.psychologist_id), params={"lang": "en"}
    )

    assert response.json()["items"][0]["review_text"] == "Дуже корисна сесія, дякую."


async def test_list_reviews_empty(client, psychologist):
    response = await client.get(list_url(psychologist.psychologist_id))

    assert response.status_code == 200
    assert response.json() == {"items": [], "total": 0}


async def test_list_reviews_inactive_psychologist(client, make_psychologist):
    frozen = await make_psychologist(status=PsychologistStatus.FROZEN)

    response = await client.get(list_url(frozen.psychologist_id))

    assert response.status_code == 404
    assert response.json()["code"] == "PSYCHOLOGIST_NOT_FOUND"


async def test_list_reviews_unknown_psychologist(client):
    response = await client.get(list_url(uuid.uuid4()))

    assert response.status_code == 404
    assert response.json()["code"] == "PSYCHOLOGIST_NOT_FOUND"
