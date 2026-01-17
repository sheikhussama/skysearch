import React from 'react';
import Header from './Header';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-slate-50 relative selection:bg-indigo-500 selection:text-white font-sans text-slate-900">
            <Header />
            <main className="relative z-10 w-full">
                {children}
            </main>
        </div>
    );
};

export default Layout;
