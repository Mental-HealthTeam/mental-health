import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { useAppDispatch } from '@/app/hooks.ts'
import { openAiChat } from '@/features/ai-chat/model/aiChatSlice.ts'
import { whyUsCards } from '@/pages/Home/ui/WhyUs/whyUs.ts'
import { useGetFeaturedPsychologistQuery } from '@/entities/review/api/psychologistsApi.ts'

import featuredFemaleImage from '../../../../assets/images/featured-female.png'
import featuredMaleImage from '../../../../assets/images/featured-male.png'

import { Container } from '@/shared/ui/Container'
import { Avatar } from '@/shared/ui/Avatar'
import { PrimaryButton } from '@/shared/ui/Buttons'
import { ArrowIcon } from '@/shared/ui/Icons'
import { SectionIndex } from '@/shared/ui/SectionIndex'

import './WhyUs.scss'

export const WhyUs = () => {
    const dispatch = useAppDispatch()
    const { t, i18n } = useTranslation('whyUs')
    const lang = (i18n.resolvedLanguage ?? i18n.language).split('-')[0] === 'en' ? 'en' : 'uk'

    const { currentData: specialist, isFetching } = useGetFeaturedPsychologistQuery(lang)
    const isSpecialistLoading = isFetching && !specialist
    const specialistImage = specialist?.gender === 'male' ? featuredMaleImage : featuredFemaleImage
    const specialistBio = specialist?.short_bio.trim()
    const specialistCaption = [specialist?.full_name, specialistBio].filter(Boolean).join(', ')

    const handleOpenChat = () => {
        dispatch(openAiChat())
    }

    return (
        <section className="why-us" id="about">
            <Container className="why-us__container">
                <SectionIndex index={4} className="why-us__section-index" />

                <h2 className="why-us__title">
                    {t('title')} <span className="why-us__title-accent">{t('titleAccent')}</span>
                </h2>

                <div className="why-us__grid">
                    {whyUsCards.map((card) => {
                        const className = `why-us__card ${card.className}`

                        if (card.type === 'value') {
                            return (
                                <article className={className} key={card.id}>
                                    <strong className="why-us__value">{t(card.valueKey)}</strong>
                                    <p className="why-us__small-text">{t(card.textKey)}</p>
                                </article>
                            )
                        }

                        if (card.type === 'matching') {
                            return (
                                <article className={className} key={card.id}>
                                    <strong className="why-us__matching-value">
                                        {t(card.valueKey)}
                                    </strong>
                                    <p className="why-us__matching-text">{t(card.textKey)}</p>
                                </article>
                            )
                        }

                        return (
                            <article className={className} key={card.id}>
                                <span className="why-us__label">{t(card.labelKey)}</span>
                                <p className="why-us__caption">{t(card.captionKey)}</p>
                                <p className="why-us__text">{t(card.textKey)}</p>
                            </article>
                        )
                    })}

                    <article className="why-us__specialist" aria-busy={isSpecialistLoading}>
                        <Avatar
                            className="why-us__specialist-image"
                            src={isSpecialistLoading ? undefined : specialistImage}
                            alt={specialist?.avatar_url?.trim() ? t('specialist.imageAlt') : ''}
                            shape="rectangle"
                            isLoading={isSpecialistLoading}
                            fluid
                        />

                        <div className="why-us__specialist-info">
                            {specialist && (
                                <span className="why-us__specialist-dot" aria-hidden="true" />
                            )}

                            {specialist ? (
                                <Link
                                    className="why-us__specialist-text"
                                    to={`/psychologist-profile/${specialist.psychologist_id}`}
                                    title={specialistCaption}
                                >
                                    <strong>{specialist.full_name}</strong>
                                    {specialistBio && `, ${specialistBio}`}
                                </Link>
                            ) : (
                                <span className="why-us__specialist-status" role="status">
                                    {t(
                                        isSpecialistLoading
                                            ? 'specialist.loading'
                                            : 'specialist.unavailable',
                                    )}
                                </span>
                            )}
                        </div>
                    </article>
                </div>

                <PrimaryButton
                    className="why-us__button"
                    endIcon={<ArrowIcon />}
                    aria-label={t('cta')}
                    onClick={handleOpenChat}
                >
                    {t('cta')}
                </PrimaryButton>
            </Container>
        </section>
    )
}
