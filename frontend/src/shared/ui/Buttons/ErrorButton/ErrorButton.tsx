import classNames from 'classnames'
import type { ComponentProps } from 'react'

import { OutlineButton } from '../OutlineButton'

import './ErrorButton.scss'

type Props = Omit<ComponentProps<typeof OutlineButton>, 'variant'>

export const ErrorButton = ({ className, type = 'button', ...props }: Props) => (
    <OutlineButton
        {...props}
        type={type}
        variant="secondary"
        className={classNames('error-button', className)}
    />
)
