import classNames from 'classnames'
import { Link, type LinkProps } from 'react-router-dom'

import './TextLink.scss'

export const TextLink = ({ className, children, ...props }: LinkProps) => {
    return (
        <Link {...props} className={classNames('text-link', className)}>
            {children}
        </Link>
    )
}
