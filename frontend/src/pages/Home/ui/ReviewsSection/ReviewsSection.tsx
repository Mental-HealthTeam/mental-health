import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ReviewCard } from './ReviewCard'
import { ArrowButton } from '@/shared/ui/Buttons'
import { SectionIndex } from '@/shared/ui/SectionIndex'
import reviewsImage from '../../../../assets/images/reviews-image.png'
import { Container } from '@/shared/ui/Container'

import './ReviewsSection.scss'
import { useTranslation } from 'react-i18next'
import { useGetFeaturedReviewsQuery } from '@/entities/specialist/api/reviewsApi.ts'
import { Skeleton } from '@/shared/ui/Skeleton'
import classNames from 'classnames'
import { useScreenLayout } from '@/shared/lib/useScreenLayout.ts'

const SLIDER_GAP = 16

export const ReviewsSection = () => {
    const sliderRef = useRef<HTMLDivElement>(null)
    const { i18n, t } = useTranslation('reviews')
    const [isAtStart, setIsAtStart] = useState(true)
    const [isAtEnd, setIsAtEnd] = useState(false)
    const lang: 'uk' | 'en' = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'uk'
    const { data: reviews, isLoading, isError } = useGetFeaturedReviewsQuery({ lang })

    const { visibleCards } = useScreenLayout()

    const sliderStyle = {
        '--visible-cards': visibleCards,
    } as CSSProperties

    const items = reviews ?? []

    const hasReviews = !isLoading && !isError && items.length > 0
    const showMedia = isLoading || hasReviews

    const handlePrevious = () => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        slider.scrollBy({
            left: -(slider.clientWidth + SLIDER_GAP),
            behavior: 'smooth',
        })
    }

    const handleNext = () => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        slider.scrollBy({
            left: slider.clientWidth + SLIDER_GAP,
            behavior: 'smooth',
        })
    }

    const updateSliderButtons = useCallback(() => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        const maxScrollLeft = slider.scrollWidth - slider.clientWidth

        setIsAtStart(slider.scrollLeft <= 1)
        setIsAtEnd(slider.scrollLeft >= maxScrollLeft - 1)
    }, [])

    useEffect(() => {
        const slider = sliderRef.current
        if (!slider) return

        updateSliderButtons()

        const observer = new ResizeObserver(updateSliderButtons)
        observer.observe(slider)
        Array.from(slider.children).forEach((child) => observer.observe(child))

        window.addEventListener('resize', updateSliderButtons)

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', updateSliderButtons)
        }
    }, [updateSliderButtons, items.length, visibleCards, isLoading, isError])

    return (
        <section className="reviews-section" aria-labelledby="reviews-section-title">
            <Container className="reviews-section__container">
                <div className="reviews-section__header">
                    <SectionIndex index={5} className="reviews-section__section-index" />

                    <h2 className="reviews-section__title" id="reviews-section-title">
                        {t('title')}
                    </h2>
                    <p className="reviews-section__subtitle">{t('subtitle')}</p>
                </div>

                <div
                    className={classNames('reviews-section__content', {
                        'reviews-section__content--no-media': !showMedia,
                    })}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={t('contentLabel')}
                >
                    {showMedia && (
                        <div className="reviews-section__media">
                            <img
                                className="reviews-section__image"
                                src={reviewsImage}
                                alt=""
                                loading="lazy"
                            />
                        </div>
                    )}

                    <div className="reviews-section__region-reviews">
                        {isLoading && (
                            <div
                                className="reviews-section__slider-wrapper"
                                style={sliderStyle}
                                role="status"
                                aria-label={t('loading')}
                            >
                                <div className="reviews-section__slider">
                                    {Array.from({ length: visibleCards }).map((_, index) => (
                                        <div className="reviews-section__slide" key={index}>
                                            <Skeleton width="100%" height={220} radius={24} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isError && !isLoading && (
                            <div className="reviews-section__state" role="alert">
                                <p>{t('loadError')}</p>
                            </div>
                        )}

                        {!isLoading && !isError && items.length === 0 && (
                            <p className="reviews-section__state" role="status">
                                {t('empty')}
                            </p>
                        )}

                        {!isLoading && !isError && items.length > 0 && (
                            <>
                                <div
                                    className="reviews-section__slider-wrapper"
                                    style={sliderStyle}
                                >
                                    <div
                                        className="reviews-section__slider"
                                        ref={sliderRef}
                                        onScroll={updateSliderButtons}
                                    >
                                        {items.map((review, index) => (
                                            <div
                                                className="reviews-section__slide"
                                                key={`${review.psychologist_id}-${index}`}
                                                role="group"
                                            >
                                                <ReviewCard
                                                    avatar={review.avatar_url_client}
                                                    name={review.client_name}
                                                    rating={review.rating}
                                                    text={review.review_text}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="reviews-section__controls">
                                    <ArrowButton
                                        direction="left"
                                        ariaLabel={t('previousReview')}
                                        onClick={handlePrevious}
                                        disabled={isAtStart}
                                    />
                                    <ArrowButton
                                        direction="right"
                                        ariaLabel={t('nextReview')}
                                        onClick={handleNext}
                                        disabled={isAtEnd}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </Container>
        </section>
    )
}
