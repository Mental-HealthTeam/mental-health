import classNames from 'classnames'

import { ArrowIcon, type ArrowDirection } from '../../Icons/ArrowIcon.tsx'

import './ArrowButton.scss'

type Props = {
    direction: ArrowDirection
    disabled?: boolean
    ariaLabel: string
    className?: string
    onClick?: () => void
}

export const ArrowButton = ({
    direction,
    disabled = false,
    ariaLabel,
    className,
    onClick,
}: Props) => (
    <button
        className={classNames('arrow-button', `arrow-button--${direction}`, className)}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={onClick}
    >
        <ArrowIcon direction={direction} />
    </button>
)
