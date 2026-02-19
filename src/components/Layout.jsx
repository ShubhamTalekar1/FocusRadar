import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs) => twMerge(clsx(inputs));

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-black text-white font-sans antialiased overflow-hidden">
            <div className="container mx-auto px-4 py-8 h-full">
                {children}
            </div>
        </div>
    );
}
