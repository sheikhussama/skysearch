import React, { useState, useEffect } from 'react';
import { Plane, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

const Header = () => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header
            className={clsx(
                "fixed top-0 w-full z-50 transition-all duration-300 border-b border-transparent",
                scrolled ? "bg-white/80 backdrop-blur-md shadow-sm border-slate-200 py-3" : "bg-transparent py-5"
            )}
        >
            <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="p-2 bg-indigo-600 rounded-lg text-white group-hover:bg-indigo-700 transition-colors">
                        <Plane className="w-5 h-5" />
                    </div>
                    <span className={clsx(
                        "text-xl font-bold tracking-tight transition-colors",
                        scrolled ? "text-slate-900" : "text-white"
                    )}>
                        SkySearch
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-8">
                    {['Explore', 'Flights', 'Hotels', 'My Trips'].map((item) => (
                        <a
                            key={item}
                            href="#"
                            className={clsx(
                                "text-sm font-medium hover:text-indigo-500 transition-colors",
                                scrolled ? "text-slate-600" : "text-slate-200"
                            )}
                        >
                            {item}
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-4">
                    <button className={clsx("px-4 py-2 rounded-full text-sm font-medium transition-colors", scrolled ? "text-slate-900 hover:bg-slate-100" : "text-white hover:bg-white/10")}>
                        Sign In
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
