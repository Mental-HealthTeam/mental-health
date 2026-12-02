import pytest
from freezegun import freeze_time

from database.models.models import PsychologistStatus

PSYCHOLOGIST = "/api/psychologists/featured"
REVIEWS = "/api/reviews/featured"

WINDOWS = [
    (f"2026-12-{day:02d} {start}", f"2026-12-{day:02d} {end}")
    for day in range(1, 8)
    for start, end in (("00:00:00", "11:59:59"), ("12:00:00", "23:59:59"))
]


async def get_at(client, moment: str, url: str):
    with freeze_time(moment):
        response = await client.get(url)
    assert response.status_code == 200
    return response.json()


async def test_featured_psychologist(client, make_psychologist):
    psychologist = await make_psychologist(avatar_url="https://example.com/a.jpg")

    response = await client.get(PSYCHOLOGIST)

    assert response.status_code == 200
    assert response.json() == {
        "psychologist_id": str(psychologist.psychologist_id),
        "full_name": "Тест Психолог",
        "gender": "female",
        "languages": ["uk"],
        "short_bio": "Запити",
        "avatar_url": "https://example.com/a.jpg",
    }


async def test_featured_psychologist_in_english(client, psychologist):
    response = await client.get(PSYCHOLOGIST, params={"lang": "en"})

    assert response.json()["full_name"] == "Test Psychologist"
    assert response.json()["short_bio"] == "Scope"


async def test_featured_psychologist_skips_profile_without_language(
    client, make_psychologist
):
    await make_psychologist(full_name_eng=None)

    response = await client.get(PSYCHOLOGIST, params={"lang": "en"})

    assert response.status_code == 404
    assert response.json()["code"] == "PSYCHOLOGIST_NOT_FOUND"


async def test_featured_psychologist_only_active(client, make_psychologist):
    await make_psychologist(status=PsychologistStatus.FROZEN)
    await make_psychologist(status=PsychologistStatus.PENDING_MODERATION)

    response = await client.get(PSYCHOLOGIST)

    assert response.status_code == 404
    assert response.json()["code"] == "PSYCHOLOGIST_NOT_FOUND"


async def test_featured_psychologist_rotates_every_window(client, make_psychologist):
    for _ in range(5):
        await make_psychologist()
    shown = set()

    for start, end in WINDOWS:
        first = await get_at(client, start, PSYCHOLOGIST)
        last = await get_at(client, end, PSYCHOLOGIST)
        assert first == last
        shown.add(first["psychologist_id"])

    assert len(shown) > 1


async def test_featured_reviews(
    client, reviewer, make_featured_psychologist, make_review
):
    psychologist = await make_featured_psychologist()
    await make_review(reviewer, psychologist, rating=4)

    response = await client.get(REVIEWS)

    assert response.status_code == 200
    assert response.json() == [
        {
            "psychologist_id": str(psychologist.psychologist_id),
            "psychologist_full_name": "Тест Психолог",
            "client_name": "Оля",
            "avatar_url_client": "https://example.com/client.jpg",
            "avatar_url_psychologist": "https://example.com/psychologist.jpg",
            "review_text": "Дуже корисна сесія, дякую.",
            "rating": 4,
        }
    ]


async def test_featured_reviews_empty(client):
    response = await client.get(REVIEWS)

    assert response.status_code == 200
    assert response.json() == []


async def test_featured_reviews_one_per_psychologist(
    client, reviewer, make_featured_psychologist, make_review
):
    for _ in range(5):
        psychologist = await make_featured_psychologist()
        for _ in range(3):
            await make_review(reviewer, psychologist)

    default = await client.get(REVIEWS)
    everyone = await client.get(REVIEWS, params={"limit": 10})

    default_ids = [item["psychologist_id"] for item in default.json()]
    all_ids = [item["psychologist_id"] for item in everyone.json()]
    assert len(default_ids) == len(set(default_ids)) == 3
    assert len(all_ids) == len(set(all_ids)) == 5


@pytest.mark.parametrize("limit", [0, 11])
async def test_featured_reviews_invalid_limit(client, limit):
    response = await client.get(REVIEWS, params={"limit": limit})

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


async def test_featured_reviews_only_active_psychologists(
    client, reviewer, make_featured_psychologist, make_review
):
    frozen = await make_featured_psychologist(status=PsychologistStatus.FROZEN)
    await make_review(reviewer, frozen)

    response = await client.get(REVIEWS)

    assert response.json() == []


async def test_featured_reviews_skip_psychologist_without_avatar(
    client, reviewer, make_psychologist, make_review
):
    await make_review(reviewer, await make_psychologist())

    response = await client.get(REVIEWS)

    assert response.json() == []


@pytest.mark.parametrize(
    "profile",
    [
        {"name": None, "avatar_url": "https://example.com/c.jpg"},
        {"name": "Петро", "avatar_url": None},
    ],
)
async def test_featured_reviews_skip_client_with_incomplete_profile(
    client, reviewer, make_user, make_featured_psychologist, make_review, profile
):
    psychologist = await make_featured_psychologist()
    incomplete = await make_user(**profile)
    for _ in range(5):
        await make_review(incomplete, psychologist)
    await make_review(reviewer, psychologist, review_text="Єдиний повний відгук.")

    for start, _ in WINDOWS:
        items = await get_at(client, start, REVIEWS)
        assert [item["review_text"] for item in items] == ["Єдиний повний відгук."]


async def test_featured_reviews_in_english_need_english_text(
    client, reviewer_with_eng_name, make_featured_psychologist, make_review
):
    translated = await make_featured_psychologist()
    untranslated = await make_featured_psychologist()
    await make_review(reviewer_with_eng_name, translated)
    await make_review(reviewer_with_eng_name, untranslated, review_text_eng=None)

    response = await client.get(REVIEWS, params={"lang": "en"})

    assert [item["psychologist_id"] for item in response.json()] == [
        str(translated.psychologist_id)
    ]
    assert response.json()[0]["psychologist_full_name"] == "Test Psychologist"
    assert response.json()[0]["review_text"] == "A very helpful session, thanks."


async def test_featured_reviews_rotate_every_window(
    client, reviewer, make_featured_psychologist, make_review
):
    for number in range(5):
        psychologist = await make_featured_psychologist()
        for variant in range(3):
            await make_review(
                reviewer, psychologist,
                review_text=f"Відгук {variant} про психолога {number}.",
            )
    shown = set()

    for start, end in WINDOWS:
        first = await get_at(client, start, REVIEWS)
        last = await get_at(client, end, REVIEWS)
        assert first == last
        shown.add(tuple(item["review_text"] for item in first))

    assert len(shown) > 1
