import React from 'react';
import SearchForm from '../components/features/search/SearchForm';
import FlightList from '../components/features/results/FlightList';
import PriceGraph from '../components/features/analytics/PriceGraph';
import FilterSidebar from '../components/features/filters/FilterSidebar';
import { useFlight } from '../context/FlightContext';
import { motion } from 'framer-motion';

const Home = () => {
    const { flights, loading, error } = useFlight();

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative h-[500px] md:h-[600px] flex items-center justify-center px-4 bg-slate-900">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/50" />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative z-40 w-full max-w-5xl mx-auto text-center space-y-6 pt-20"
                >
                    <motion.h1
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-4xl md:text-6xl font-extrabold text-white tracking-tight"
                    >
                        Discover your next <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">adventure</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto"
                    >
                        Lightning fast flight search with real-time price trends and analytics.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8, type: "spring", stiffness: 100 }}
                        className="pt-8"
                    >
                        <SearchForm />
                    </motion.div>
                </motion.div>
            </section>

            {/* Results Section */}
            <section id="results-section" className="container mx-auto px-4 py-8 -mt-20 relative z-30">
                {/* Results Grid with Sidebar */}
                {(flights.length > 0 || loading || error) && (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <FilterSidebar />
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-3 space-y-6">
                            {flights.length > 0 && <PriceGraph />}
                            <FlightList />
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;
