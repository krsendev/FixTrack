import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M12 10.5H28M12 20H22.5M12 29.5H17.5"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
            />
            <circle
                cx="26.5"
                cy="25.5"
                r="6.25"
                stroke="currentColor"
                strokeWidth="2.8"
            />
            <path
                d="M24 25.5L25.8 27.3L29.2 23.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
