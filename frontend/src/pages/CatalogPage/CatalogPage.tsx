import { useId, useLayoutEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'

import { useDispatch } from 'react-redux'
import { Header, catalogNavigationItems } from '@/widgets/header'
import { addInitialText, openAiChat } from '@/features/ai-chat'
import { AiChat } from '@/widgets/ai-chat'
import { Footer } from '@/widgets/footer'
import { BackButton } from '@/shared/ui/Buttons'
import { Container } from '@/shared/ui/Container'
import { Search } from '@/shared/ui/Search'

import type { CatalogQuery } from './model/catalog.types'
import { CatalogFilterPanel } from './ui/CatalogFilterPanel.tsx'
import { SpecialistCard } from '@/widgets/specialist-card'
import './CatalogPage.scss'
import type { CatalogFilterValues } from './ui/CatalogFilters.tsx'
import { CatalogResults } from './ui/CatalogResults.tsx'

const createEmptyFilters = (): CatalogFilterValues => ({
    topics: [],
    minPrice: '',
    maxPrice: '',
    day: '',
})

export const CatalogPage = () => {
    const { t, i18n } = useTranslation('catalog')
    const dispatch = useDispatch()
    const titleId = useId()

    const [filters, setFilters] = useState(createEmptyFilters)

    const lang = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'uk'

    const params: CatalogQuery = {
        lang,
        symptomCodes: filters.topics,
        minPrice: filters.minPrice === '' ? undefined : Number(filters.minPrice),
        maxPrice: filters.maxPrice === '' ? undefined : Number(filters.maxPrice),
        availableDay: filters.day || undefined,
    }

    const handleApply = (values: CatalogFilterValues) => {
        setFilters({
            topics: [...new Set(values.topics)].sort(),
            minPrice: values.minPrice,
            maxPrice: values.maxPrice,
            day: values.day,
        })
    }

    const handleSearch = (value: string) => {
        dispatch(addInitialText(value))
        if (value) {
            dispatch(openAiChat())
        }
    }

    const { state } = useLocation()

    useLayoutEffect(() => {
        if (state?.scrollToTop) {
            window.scrollTo({ top: 0, behavior: 'instant' })
        }
    }, [state])

    return (
        <div className="catalog-page">
            <Header variant="page" navigationItems={catalogNavigationItems} />

            <main className="catalog-page__main">
                <Container className="catalog-page__container">
                    <BackButton className="catalog-page__back" />

                    <div className="catalog-page__search" id="search">
                        <p className="catalog-page__hint">{t('searchHint')}</p>

                        <Search
                            fullWidth
                            placeholder={t('searchPlaceholder')}
                            buttonText={t('searchButton')}
                            onSubmit={handleSearch}
                        />
                    </div>

                    <section aria-labelledby={titleId} id="catalog">
                        <CatalogFilterPanel titleId={titleId} onApply={handleApply} />

                        <CatalogResults params={params} />
                    </section>
                </Container>
            </main>

            <AiChat SpecialistCard={SpecialistCard} />
            <Footer />
        </div>
    )
}
