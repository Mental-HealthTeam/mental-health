import classNames from 'classnames'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SpecialistReviewCard } from '../../../pages/PsychologistProfile/components/SpecialistReviewCard'
import type { PsychologistReview } from '../../../types/review'
import { ArrowButton } from '../../UI/ArrowButton'
import { Skeleton } from '../../UI/Skeleton'

import './ReviewsCard.scss'

type Props = {
    className?: string
    reviews?: PsychologistReview[]
    isLoading?: boolean
    isError?: boolean
    onRetry?: () => void
}

export const ReviewsCard = ({
    className,
    reviews = [],
    isLoading = false,
    isError = false,
    onRetry,
}: Props) => {
    const [index, setIndex] = useState(0)
    const trackRef = useRef<HTMLDivElement>(null)

    const { t } = useTranslation('specialistProfile')
    const { t: tReviews } = useTranslation('reviews')

    const scrollToIndex = (i: number) => {
        const element = trackRef.current
        if (!element) return

        const slide = element.children[i] as HTMLElement | undefined
        if (!slide) return

        const left =
            slide.getBoundingClientRect().left -
            element.getBoundingClientRect().left +
            element.scrollLeft

        element.scrollTo({ left, behavior: 'smooth' })
    }

    const handleScroll = () => {
        const element = trackRef.current
        if (!element || !element.clientWidth) return

        setIndex(Math.round(element.scrollLeft / element.clientWidth))
    }

    if (isLoading) {
        return (
            <section
                className={classNames('reviews-card', className)}
                role="status"
                aria-label={tReviews('loading')}
            >
                <Skeleton width="100%" height={220} radius={24} />
            </section>
        )
    }

    if (isError) {
        return (
            <section className={classNames('reviews-card', className)}>
                <div className="reviews-card__state" role="alert">
                    <p className="reviews-card__text-no-reviews">{tReviews('loadError')}</p>
                    {onRetry && (
                        <button type="button" onClick={onRetry}>
                            {tReviews('retry')}
                        </button>
                    )}
                </div>
            </section>
        )
    }

    if (reviews.length === 0) {
        return (
            <section className={classNames('reviews-card', className)}>
                <p className="reviews-card__text-no-reviews">{t('reviews.empty')}</p>
            </section>
        )
    }

    return (
        <section className={classNames('reviews-card', className)}>
            <div className="reviews-card__panel">
                <div className="reviews-card__slider-wrapper">
                    <div className="reviews-card__slider" ref={trackRef} onScroll={handleScroll}>
                        {reviews.map((review, i) => (
                            <div
                                className="reviews-card__slide"
                                key={`${review.created_at}-${i}`}
                                role="group"
                            >
                                <SpecialistReviewCard
                                    avatar={review.client.avatar_url}
                                    date={review.created_at}
                                    name={review.client.name ?? tReviews('anonymous')}
                                    rating={review.rating}
                                    text={review.review_text}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="reviews-card__controls">
                    <ArrowButton
                        direction="left"
                        ariaLabel={t('reviews.previousAriaLabel')}
                        disabled={index === 0}
                        onClick={() => scrollToIndex(index - 1)}
                    />

                    <ArrowButton
                        direction="right"
                        ariaLabel={t('reviews.nextAriaLabel')}
                        disabled={index >= reviews.length - 1}
                        onClick={() => scrollToIndex(index + 1)}
                    />
                </div>
            </div>
        </section>
    )
}
