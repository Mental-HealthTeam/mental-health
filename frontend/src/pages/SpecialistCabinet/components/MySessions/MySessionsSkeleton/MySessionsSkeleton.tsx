import { useTranslation } from 'react-i18next'
import { Skeleton } from '../../../../../components/UI/Skeleton'

const SKELETON_ROWS = 4

export const MySessionsSkeleton = () => {
    const { t } = useTranslation('session')

    return (
        <div
            className="my-sessions__scroll"
            role="status"
            aria-label={t('loading')}
            aria-busy="true"
        >
            <div className="my-sessions__days">
                <div className="my-sessions__day">
                    <div className="my-sessions__day-title" aria-hidden="true">
                        <Skeleton width={160} height={24} radius={8} />
                    </div>

                    <div className="my-sessions__head" aria-hidden="true">
                        <span>{t('tableHead.status')}</span>
                        <span>{t('tableHead.time')}</span>
                        <span>{t('tableHead.client')}</span>
                        <span>{t('tableHead.actions')}</span>
                    </div>

                    <div className="my-sessions__list" aria-hidden="true">
                        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
                            <div className="my-sessions__session-card" key={index}>
                                <Skeleton width="100%" height={64} radius={16} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}