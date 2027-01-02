import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

export const GoogleIcon = ({ width = 26, height = 26, ...props }: Props) => (
    <svg
        width={width}
        height={height}
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <path
            fill="#4285F4"
            d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11.02a9.42 9.42 0 0 1-4.09 6.18v5.14h6.62c3.87-3.57 6.06-8.82 6.06-14.82z"
        />
        <path
            fill="#34A853"
            d="M24 44c5.4 0 9.93-1.79 13.24-4.85l-6.62-5.14c-1.79 1.2-4.08 1.91-6.62 1.91-5.22 0-9.64-3.52-11.22-8.25H5.94v5.29A20 20 0 0 0 24 44z"
        />
        <path
            fill="#FBBC05"
            d="M12.78 27.67a12.02 12.02 0 0 1 0-7.34v-5.29H5.94a20 20 0 0 0 0 17.92z"
        />
        <path
            fill="#EA4335"
            d="M24 12.08c2.94 0 5.58 1.01 7.66 3l5.74-5.74A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.94 15.04l6.84 5.29C14.36 15.6 18.78 12.08 24 12.08z"
        />
    </svg>
)
