import time
from uuid import UUID

from fastapi import status
from sqlalchemy import select, func, cast, String, and_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from config.settings import BaseAppSettings
from database.models.models import User, Booking, Review, Language, Psychologist, PsychologistStatus, BookingStatus
from exceptions.base import AppError
from schemas.reviews import ReviewCreate, ReviewResponse, UserReview, ReviewViewResponse, ReviewListResponse, \
    FeaturedReviewResponse
from services.localization import pick
from services.psychologist_service import _contains_latin, _contains_cyrillic


async def create_comment_service(
    db: AsyncSession,
    current_user: User,
    data: ReviewCreate
):
    if current_user.id != data.client_id:
        raise AppError(
            status.HTTP_403_FORBIDDEN,
            "REVIEW_CLIENT_MISMATCH",
            "You can only leave a review on your own behalf.",
        )
    booking = await db.get(Booking, data.booking_id)
    if not booking:
        raise AppError(
            status.HTTP_404_NOT_FOUND,
            "BOOKING_NOT_FOUND",
            "Booking not found.",
        )
    if (
        booking.psychologist_id != data.psychologist_id
        or booking.client_id != data.client_id
    ):
        raise AppError(
            status.HTTP_404_NOT_FOUND,
            "BOOKING_NOT_FOUND",
            "Booking not found.",
        )
    if booking.status != BookingStatus.COMPLETED:
        raise AppError(
            status.HTTP_409_CONFLICT,
            "REVIEW_SESSION_NOT_COMPLETED",
            "You can only review a completed session.",
        )
    review = Review(
        booking_id=data.booking_id,
        client_id=data.client_id,
        psychologist_id=data.psychologist_id,
        rating=data.rating,
        review_text=data.review_text,
        review_text_eng=data.review_text_eng,
    )
    try:
        db.add(review)
        await db.commit()
    except IntegrityError as e:
        await db.rollback()
        raise AppError(
            status.HTTP_409_CONFLICT,
            "REVIEW_ALREADY_EXISTS",
            "A review for this booking already exists.",
        ) from e
    except SQLAlchemyError as e:
        await db.rollback()
        raise AppError(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "REVIEW_CREATE_FAILED",
            "Could not save your review. Please try again later.",
        ) from e
    user = UserReview(
        name=current_user.name,
        avatar_url=current_user.avatar_url
    )
    return ReviewResponse(
        client=user,
        booking_id=review.booking_id,
        psychologist_id=review.psychologist_id,
        review_text=review.review_text,
        review_text_eng=review.review_text_eng,
        rating=review.rating,
        created_at=review.created_at
    )


async def get_psychologist_comments_service(
    psychologist_id: UUID,
    db: AsyncSession,
    lang: Language,
    limit: int,
    offset: int
):
    psychologist = await db.get(Psychologist, psychologist_id)

    if (
            not psychologist
            or psychologist.profile_status != PsychologistStatus.ACTIVE
    ):
        raise AppError(
            status.HTTP_404_NOT_FOUND,
            "PSYCHOLOGIST_NOT_FOUND",
            "Psychologist not found",
        )
    filters = [
        Review.psychologist_id == psychologist_id,
    ]

    stmt = select(Review).where(
        *filters
    ).options(
        selectinload(Review.client),
    ).order_by(
        Review.created_at.desc()
    ).offset(offset).limit(limit)
    result = await db.execute(stmt)
    reviews = result.scalars().all()

    stmt = select(func.count()).where(
        *filters
    )
    total = (await db.execute(stmt)).scalar()
    items = [
        ReviewViewResponse(
            client=UserReview(
                name=review.client.name,
                avatar_url=review.client.avatar_url
            ),
            psychologist_id=review.psychologist_id,
            review_text=pick(
                review.review_text,
                review.review_text_eng,
                lang
            ),
            rating=review.rating,
            created_at=review.created_at
        )
        for review in reviews
    ]

    return ReviewListResponse(
        items=items,
        total=total
    )


async def get_featured_reviews_service(
    db: AsyncSession,
    settings: BaseAppSettings,
    lang: Language,
    limit: int
):
    slot = int(time.time()) // settings.FEATURED_ROTATION_PERIOD_SECONDS
    if lang == Language.UKRAINIAN:
        name_attr, review_text_attr = "full_name", "review_text"
        name_pattern = "[\u0400-\u04FF]"
    else:
        name_attr, review_text_attr = "full_name_eng", "review_text_eng"
        name_pattern = "[A-Za-z]"

    ranked = select(
        Review.booking_id,
        func.row_number().over(
            partition_by=Review.psychologist_id,
            order_by=func.md5(cast(Review.booking_id, String) + f":{slot}")
        ).label("position")
    ).join(
        Review.psychologist
    ).where(
        getattr(Review, review_text_attr).is_not(None),
        Psychologist.profile_status == PsychologistStatus.ACTIVE,
        getattr(Psychologist, name_attr).is_not(None),
        Psychologist.user.has(User.avatar_url.is_not(None)),
        Review.client.has(
            and_(
                User.name.regexp_match(name_pattern),
                User.avatar_url.is_not(None)
            )
        ),

    ).subquery()

    stmt = select(Review).join(
        ranked, ranked.c.booking_id == Review.booking_id,
    ).options(
        selectinload(Review.psychologist),
        selectinload(Review.client)
    ).where(
        ranked.c.position == 1,
    ).order_by(
        func.md5(cast(Review.psychologist_id, String) + f":{slot}")
    ).limit(limit)

    result = await db.execute(stmt)
    reviews = result.scalars().all()

    reviews = [
        FeaturedReviewResponse(
            psychologist_id=review.psychologist_id,
            psychologist_full_name=getattr(review.psychologist, name_attr),
            client_name=review.client.name,
            avatar_url_client=review.client.avatar_url,
            avatar_url_psychologist=review.psychologist.avatar_url,
            review_text=getattr(review, review_text_attr),
            rating=review.rating
        )
        for review in reviews
    ]

    return reviews
