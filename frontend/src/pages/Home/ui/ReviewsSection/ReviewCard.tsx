import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import { Avatar } from '@/shared/ui/Avatar'
import { ReviewIcon, StarIcon } from '@/shared/ui/Icons'
import type { Rating } from '@/entities/specialist/modal/specialist.ts'

import './ReviewCard.scss'

type Props = {
    className?: string
    name: string
    text: string
    rating: Rating
    avatar?: string | null
    age?: number | null
    date?: string | null
}

const MAX_RATING = 5

export const ReviewCard = ({ age, avatar, date, name, rating, text, className }: Props) => {
    const { t, i18n } = useTranslation('reviews')

    const parsedDate = date ? new Date(date.length === 10 ? `${date}T00:00:00` : date) : null
    const hasDate = parsedDate !== null && Number.isFinite(parsedDate.getTime())

    const formattedDate = hasDate
        ? new Intl.DateTimeFormat(i18n.language, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          }).format(parsedDate)
        : null

    return (
        <article className={classNames('review-card', className)}>
            <ReviewIcon className="review-card__icon" />

            <div className="review-card__header">
                <Avatar src={avatar ?? undefined} className="review-card__avatar" alt="" />
                <div className="review-card__author">
                    <h3 className="review-card__name">
                        {name}
                        {age != null && `, ${t('age', { count: age })}`}
                    </h3>
                    {formattedDate && date && (
                        <time className="review-card__date" dateTime={date}>
                            {formattedDate}
                        </time>
                    )}
                </div>
            </div>

            <div
                className="review-card__rating"
                role="img"
                aria-label={t('ratingLabel', { rating })}
            >
                {Array.from({ length: MAX_RATING }, (_, i) => (
                    <span
                        className={classNames('review-card__star', {
                            'review-card__star--empty': i >= rating,
                        })}
                        aria-hidden="true"
                        key={i}
                    >
                        <StarIcon />
                    </span>
                ))}
            </div>

            <p className="review-card__text">{text}</p>
        </article>
    )
}
