import { ArrowRight } from 'lucide-react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode
  variant?: 'primary' | 'secondary'
  withArrow?: boolean
}

function ButtonLink({
  children,
  className = '',
  variant = 'primary',
  withArrow = false,
  ...props
}: ButtonLinkProps) {
  return (
    <a
      className={`button button-${variant}${className ? ` ${className}` : ''}`}
      {...props}
    >
      {children}
      {withArrow && <ArrowRight aria-hidden="true" />}
    </a>
  )
}

export default ButtonLink
