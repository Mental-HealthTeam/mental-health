import { useState } from 'react'
import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import { Tab } from '@/shared/ui/Tab'
import type { SpecialistProfile } from '@/entities/specialist/modal/specialist.ts'
import type { PsychologistReview } from '@/entities/review/model/review.ts'

import './ProfileTabs.scss'
import { ReviewsCard } from './ReviewsCard/ReviewsCard'
import { AboutCard } from './AboutCard'
import { EducationCard } from './EducationCard'
import { SpecializationsCard } from './SpecializationsCard'

type ProfileSection = 'basicInf' | 'reviews'

type Props = {
    specialist: SpecialistProfile
    showReviews?: boolean
    reviews?: PsychologistReview[]
    reviewsLoading?: boolean
    reviewsError?: boolean
    onReviewsRetry?: () => void
    className?: string
}

export const ProfileTabs = ({
    specialist,
    showReviews = false,
    reviews = [],
    reviewsLoading = false,
    reviewsError = false,
    onReviewsRetry,
    className,
}: Props) => {
    const { t } = useTranslation('specialistProfile')
    const [activeSection, setActiveSection] = useState<ProfileSection>('basicInf')

    const hasReviewsTab = showReviews
    const currentSection = hasReviewsTab ? activeSection : 'basicInf'

    const content =
        currentSection === 'reviews' ? (
            <ReviewsCard
                key={specialist.psychologist_id}
                className="profile-tabs__reviews"
                reviews={reviews}
                isLoading={reviewsLoading}
                isError={reviewsError}
                onRetry={onReviewsRetry}
            />
        ) : (
            <div className="profile-tabs__basic-information">
                <AboutCard className="profile-tabs__about-card" about={specialist.bio.about} />
                <EducationCard
                    className="profile-tabs__education-card"
                    certificates={specialist.certificates}
                />
                <SpecializationsCard
                    className="profile-tabs__specializations"
                    tags_symptoms={specialist.topics}
                />
            </div>
        )

    return (
        <div className={classNames('profile-tabs', className)} id="info">
            <div className="profile-tabs__switch" role="tablist">
                <Tab
                    isActive={currentSection === 'basicInf'}
                    className="profile-tabs__item"
                    onClick={() => setActiveSection('basicInf')}
                >
                    {t('tabs.basicInfo')}
                </Tab>
                {hasReviewsTab && (
                    <Tab
                        isActive={currentSection === 'reviews'}
                        className="profile-tabs__item"
                        onClick={() => setActiveSection('reviews')}
                    >
                        {t('tabs.reviews')}
                    </Tab>
                )}
            </div>

            <div
                className="profile-tabs__panel"
                role={hasReviewsTab ? 'tabpanel' : undefined}
                id="profile-panel"
            >
                {content}
            </div>
        </div>
    )
}
