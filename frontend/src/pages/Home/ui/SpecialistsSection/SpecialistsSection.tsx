import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
    useGetSymptomCodesQuery,
    useLazyGetPsychologistsQuery,
} from '@/entities/review/api/psychologistsApi.ts'
import type { Psychologist, SymptomCode } from '@/entities/specialist/modal/psychologist.ts'

import { Container } from '@/shared/ui/Container'
import { SpecialistCard, SpecialistCardSkeleton } from '@/widgets/specialist-card'
import { ArrowButton } from '@/shared/ui/Buttons'
import { TagButton, TagButtonSkeleton } from '@/shared/ui/Buttons'
import { TextLink } from '@/shared/ui/Buttons/TextLink'
import { SectionIndex } from '@/shared/ui/SectionIndex'

import { SPECIALISTS_FILTER_CODES } from './specialistsFilters.ts'

import './SpecialistsSection.scss'
import { useScreenLayout } from '@/shared/lib/useScreenLayout.ts'

const SLIDER_GAP = 16
const PAGE_SIZE = 5
const ALL_FILTER = 'all'
const EMERGENCY_FILTER = 'emergency'
const TOUCH_LAYOUT_QUERY = '(width < 1024px)'

const cardContentHidden = { '--specialist-content-opacity': 0 }
const cardContentVisible = { '--specialist-content-opacity': 1 }

type Pagination = {
    nextOffset: number
    hasMore: boolean
    isLoading: boolean
}

type CarouselProps = {
    lang: 'en' | 'uk'
    symptomCode?: SymptomCode
}

const SpecialistsCarousel = ({ lang, symptomCode }: CarouselProps) => {
    const { t } = useTranslation(['psychologists', 'accessibility'])
    const { visibleCards } = useScreenLayout()
    const prefersReducedMotion = useReducedMotion()
    const scrollBehavior = prefersReducedMotion ? 'instant' : 'smooth'

    const sliderRef = useRef<HTMLDivElement>(null)
    const paginationRef = useRef<Pagination | null>(null)

    const [specialists, setSpecialists] = useState<Psychologist[]>([])
    const [hasMore, setHasMore] = useState(true)
    const [isInitialLoading, setIsInitialLoading] = useState(true)
    const [isAtStart, setIsAtStart] = useState(true)
    const [isAtEnd, setIsAtEnd] = useState(false)

    const [getPsychologists, { isError: isSpecialistsError }] = useLazyGetPsychologistsQuery()

    const requestPage = useCallback(
        (offset: number) =>
            getPsychologists({
                limit: PAGE_SIZE,
                offset,
                symptomCodes: symptomCode ? [symptomCode] : undefined,
                lang,
            }),
        [getPsychologists, lang, symptomCode],
    )

    const appendPage = useCallback((pagination: Pagination, result: Psychologist[]) => {
        if (paginationRef.current !== pagination) {
            return false
        }

        pagination.nextOffset += result.length
        pagination.hasMore = result.length > 0
        setHasMore(pagination.hasMore)

        if (result.length > 0) {
            setSpecialists((current) => [...current, ...result])
        }

        return pagination.hasMore
    }, [])

    useEffect(() => {
        const pagination: Pagination = {
            nextOffset: 0,
            hasMore: true,
            isLoading: true,
        }

        paginationRef.current = pagination
        const request = requestPage(0)

        void request
            .unwrap()
            .then((result) => {
                appendPage(pagination, result)
            })
            .catch(() => {
                // RTK Query exposes the request error through isSpecialistsError.
            })
            .finally(() => {
                pagination.isLoading = false

                if (paginationRef.current === pagination) {
                    setIsInitialLoading(false)
                }
            })

        return () => {
            if (paginationRef.current === pagination) {
                paginationRef.current = null
            }
        }
    }, [appendPage, requestPage])

    const loadMore = useCallback(async (): Promise<boolean> => {
        const pagination = paginationRef.current

        if (!pagination || pagination.isLoading || !pagination.hasMore) {
            return false
        }

        pagination.isLoading = true

        try {
            const result = await requestPage(pagination.nextOffset).unwrap()

            return appendPage(pagination, result)
        } catch {
            return false
        } finally {
            pagination.isLoading = false
        }
    }, [appendPage, requestPage])

    const updateSliderButtons = useCallback((slider: HTMLDivElement) => {
        const remainingScroll = slider.scrollWidth - slider.clientWidth - slider.scrollLeft

        setIsAtStart(slider.scrollLeft <= 1)
        setIsAtEnd(remainingScroll <= 1)
    }, [])

    const handleSliderScroll = () => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        updateSliderButtons(slider)

        if (isInitialLoading || !window.matchMedia(TOUCH_LAYOUT_QUERY).matches) {
            return
        }

        const remainingScroll = slider.scrollWidth - slider.clientWidth - slider.scrollLeft

        if (slider.scrollLeft > 1 && remainingScroll <= SLIDER_GAP) {
            void loadMore()
        }
    }

    useEffect(() => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        const updateLayout = () => {
            updateSliderButtons(slider)

            if (
                !isInitialLoading &&
                specialists.length > 0 &&
                window.matchMedia(TOUCH_LAYOUT_QUERY).matches &&
                slider.scrollWidth <= slider.clientWidth + 1
            ) {
                void loadMore()
            }
        }

        const observer = new ResizeObserver(updateLayout)
        observer.observe(slider)
        window.addEventListener('resize', updateLayout)

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', updateLayout)
        }
    }, [isInitialLoading, loadMore, specialists.length, updateSliderButtons])

    const getSlideStep = (slider: HTMLDivElement) => {
        const firstSlide = slider.querySelector<HTMLElement>('.specialists-section__slide')

        return firstSlide ? firstSlide.getBoundingClientRect().width + SLIDER_GAP : 0
    }

    const handlePrevious = () => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        const slideStep = getSlideStep(slider)

        if (slideStep) {
            slider.scrollBy({ left: -slideStep, behavior: scrollBehavior })
        }
    }

    const handleNext = async () => {
        const slider = sliderRef.current

        if (!slider) {
            return
        }

        const slideStep = getSlideStep(slider)

        if (!slideStep) {
            return
        }

        const remainingScroll = slider.scrollWidth - slider.clientWidth - slider.scrollLeft

        if (remainingScroll > 1) {
            slider.scrollBy({ left: slideStep, behavior: scrollBehavior })
            return
        }

        if (await loadMore()) {
            requestAnimationFrame(() => {
                if (sliderRef.current === slider) {
                    slider.scrollBy({ left: slideStep, behavior: scrollBehavior })
                }
            })
        }
    }

    if (!isInitialLoading && specialists.length === 0) {
        return (
            <p className="specialists-section__status">
                {t(
                    isSpecialistsError
                        ? 'psychologists:section.specialistsError'
                        : 'psychologists:section.empty',
                )}
            </p>
        )
    }

    const sliderStyle = {
        '--visible-cards': visibleCards,
    } as CSSProperties

    const hideDesktopNavigation =
        isInitialLoading || (specialists.length <= visibleCards && !hasMore)
    const hideMobileNavigation = isInitialLoading || (specialists.length <= 1 && !hasMore)
    const slides = isInitialLoading
        ? Array.from({ length: PAGE_SIZE }, () => undefined)
        : specialists

    const fadeOutTransition = {
        duration: prefersReducedMotion ? 0 : 0.18,
        ease: 'easeOut',
    } as const

    return (
        <>
            <div className="specialists-section__carousel" aria-busy={isInitialLoading}>
                <div
                    className="specialists-section__side-navigation"
                    aria-hidden={hideDesktopNavigation}
                >
                    <ArrowButton
                        direction="left"
                        ariaLabel={t('accessibility:previousSpecialist')}
                        onClick={handlePrevious}
                        disabled={isAtStart}
                    />
                </div>

                <div className="specialists-section__slider-wrapper" style={sliderStyle}>
                    <div
                        className="specialists-section__slider"
                        ref={sliderRef}
                        onScroll={handleSliderScroll}
                    >
                        {slides.map((specialist, index) => (
                            <div className="specialists-section__slide" key={index}>
                                <AnimatePresence mode="wait">
                                    {specialist ? (
                                        <motion.div
                                            key={specialist.psychologist_id}
                                            className="specialists-section__slide-content"
                                            initial={
                                                prefersReducedMotion ? false : cardContentHidden
                                            }
                                            animate={cardContentVisible}
                                            exit={{
                                                ...cardContentHidden,
                                                transition: fadeOutTransition,
                                            }}
                                            transition={{
                                                duration: prefersReducedMotion ? 0 : 0.5,
                                                ease: 'easeInOut',
                                            }}
                                        >
                                            <SpecialistCard {...specialist} />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="skeleton"
                                            className="specialists-section__slide-content"
                                            aria-hidden="true"
                                            initial={false}
                                            animate={cardContentVisible}
                                            exit={cardContentHidden}
                                            transition={fadeOutTransition}
                                        >
                                            <SpecialistCardSkeleton />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    className="specialists-section__side-navigation"
                    aria-hidden={hideDesktopNavigation}
                >
                    <ArrowButton
                        direction="right"
                        ariaLabel={t('accessibility:nextSpecialist')}
                        onClick={handleNext}
                        disabled={isAtEnd && !hasMore}
                    />
                </div>
            </div>

            {isInitialLoading && (
                <span className="specialists-section__loading-label" role="status">
                    {t('psychologists:section.loading')}
                </span>
            )}

            <div
                className="specialists-section__mobile-navigation"
                aria-hidden={hideMobileNavigation}
            >
                <ArrowButton
                    direction="left"
                    ariaLabel={t('accessibility:previousSpecialist')}
                    onClick={handlePrevious}
                    disabled={isAtStart}
                />

                <ArrowButton
                    direction="right"
                    ariaLabel={t('accessibility:nextSpecialist')}
                    onClick={handleNext}
                    disabled={isAtEnd && !hasMore}
                />
            </div>
        </>
    )
}

export const SpecialistsSection = () => {
    const { t, i18n } = useTranslation(['psychologists', 'symptoms', 'accessibility'])
    const lang = i18n.language === 'en' ? 'en' : 'uk'
    const [activeFilter, setActiveFilter] = useState(ALL_FILTER)

    const {
        data: symptomCodes = [],
        isLoading: isSymptomsLoading,
        isError: isSymptomsError,
    } = useGetSymptomCodesQuery()

    const availableFilters = SPECIALISTS_FILTER_CODES.filter((code) => symptomCodes.includes(code))
    const selectedSymptomCode = availableFilters.find((code) => code === activeFilter)

    return (
        <section className="specialists-section">
            <Container className="specialists-section__container">
                <SectionIndex index={3} className="specialists-section__section-index" />

                <h2 className="specialists-section__title">{t('psychologists:section.title')}</h2>

                {!isSymptomsError && (
                    <div
                        className="specialists-section__filters"
                        aria-label={t('accessibility:specialistsFilters')}
                        aria-busy={isSymptomsLoading}
                    >
                        {isSymptomsLoading ? (
                            <>
                                <TagButtonSkeleton />

                                {SPECIALISTS_FILTER_CODES.map((code) => (
                                    <TagButtonSkeleton key={code} />
                                ))}

                                <TagButtonSkeleton />
                            </>
                        ) : (
                            <>
                                <TagButton
                                    isSelected={activeFilter === ALL_FILTER}
                                    onClick={() => setActiveFilter(ALL_FILTER)}
                                >
                                    {t('psychologists:section.all')}
                                </TagButton>

                                {availableFilters.map((code) => (
                                    <TagButton
                                        key={code}
                                        isSelected={activeFilter === code}
                                        onClick={() => setActiveFilter(code)}
                                    >
                                        {t(`symptoms:${code}.title`)}
                                    </TagButton>
                                ))}

                                <TagButton
                                    isSelected={activeFilter === EMERGENCY_FILTER}
                                    onClick={() => setActiveFilter(EMERGENCY_FILTER)}
                                >
                                    {t('psychologists:section.emergency')}
                                </TagButton>
                            </>
                        )}
                    </div>
                )}

                {isSymptomsError && (
                    <p className="specialists-section__status">
                        {t('psychologists:section.filtersError')}
                    </p>
                )}

                <SpecialistsCarousel
                    key={`${lang}:${activeFilter}:${selectedSymptomCode ?? ''}`}
                    lang={lang}
                    symptomCode={selectedSymptomCode}
                />

                <TextLink
                    className="specialists-section__all-button"
                    to="/catalog"
                    state={{ scrollToTop: true }}
                >
                    {t('psychologists:section.viewAll')}
                </TextLink>
            </Container>
        </section>
    )
}
