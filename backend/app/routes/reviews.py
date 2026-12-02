from typing import Annotated
from fastapi import Depends, status, APIRouter, Query
from sqlalchemy.ext.asyncio import AsyncSession

from auth.dependencies import require_roles
from config.dependencies import get_settings
from config.settings import BaseAppSettings
from database import get_db
from database.models.models import UserRole, User, Language
from schemas.reviews import ReviewCreate, ReviewResponse, FeaturedReviewResponse
from services.review_service import create_comment_service, get_featured_reviews_service

router = APIRouter()


@router.post(
    "",
    response_model=ReviewResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_comment(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles(UserRole.CLIENT))],
    data: ReviewCreate
):
    return await create_comment_service(
        db=db,
        current_user=current_user,
        data=data
    )


@router.get(
    "/featured",
    response_model=list[FeaturedReviewResponse],
    status_code=status.HTTP_200_OK,
)
async def get_featured_reviews(
    db: Annotated[AsyncSession, Depends(get_db)],
    settings: Annotated[BaseAppSettings, Depends(get_settings)],
    lang: Language = Query(default=Language.UKRAINIAN),
    limit: int = Query(ge=1, le=10, default=3),
    offset: int = Query(ge=0, default=0)
):
    return await get_featured_reviews_service(
        db=db,
        settings=settings,
        lang=lang,
        limit=limit,
        offset=offset
    )
