import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import umbrellaImage from '../../../assets/images/errors/umbrella.png'
import { Container } from '@/shared/ui/Container'
import { Header } from '@/widgets/header'
import { BackButton } from '@/shared/ui/Buttons'

import './NotFoundPage.scss'
import { MinimalFooter } from '@/widgets/footer'

export const NotFoundPage = () => {
    const { t } = useTranslation('errors')

    return (
        <div className="not-found-page">
            <Header variant="page" />

            <main className="not-found-page__main">
                <Container className="not-found-page__container">
                    <BackButton className="not-found-page__back" />

                    <section
                        className="not-found-page__content"
                        aria-labelledby="not-found-page-title"
                    >
                        <h1 className="not-found-page__title" id="not-found-page-title">
                            {t('notFoundPage.title')}
                        </h1>

                        <p className="not-found-page__description">
                            {t('notFoundPage.description')}
                        </p>

                        <img
                            className="not-found-page__image"
                            src={umbrellaImage}
                            alt=""
                            width={318}
                            height={266}
                        />

                        <div className="not-found-page__actions">
                            <Link className="not-found-page__specialists-link" to="/catalog">
                                {t('notFoundPage.specialistsLink')}

                                <span aria-hidden="true">→</span>
                            </Link>

                            <Link className="not-found-page__home-link" to="/">
                                {t('notFoundPage.homeLink')}
                            </Link>
                        </div>
                    </section>
                </Container>
            </main>

            <MinimalFooter />
        </div>
    )
}
