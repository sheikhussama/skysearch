import React from 'react';
import { useFlight } from '../../../context/FlightContext';
import FlightCard from './FlightCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FilterX, Lightbulb, RotateCcw } from 'lucide-react';

const FlightList = () => {
    const { flights, filteredFlights, loading, error, resetFilters } = useFlight();

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-40 bg-slate-100 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16 px-6 bg-red-50 rounded-3xl border border-red-100 shadow-sm"
            >
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                    <Search className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-red-900 mb-2">Search error</h3>
                <p className="text-red-700 max-w-sm mx-auto mb-0">
                    {error}
                </p>
                <p className="text-red-600/60 text-sm mt-2 mb-8">
                    This can happen if the destination doesn't exist or there's a connectivity issue.
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-lg shadow-red-600/20"
                >
                    Retry search
                </button>
            </motion.div>
        );
    }

    if (filteredFlights.length === 0) {
        const isFiltered = flights.length > 0;

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16 px-6 bg-white rounded-3xl border border-slate-200 shadow-sm"
            >
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    {isFiltered ? (
                        <FilterX className="w-10 h-10 text-slate-400" />
                    ) : (
                        <Search className="w-10 h-10 text-slate-400" />
                    )}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {isFiltered ? "No matches found" : "No flights available"}
                </h3>
                <p className="text-slate-500 max-w-sm mx-auto mb-8">
                    {isFiltered
                        ? "We couldn't find any flights matching your current filters. Try adjusting them to see more results."
                        : "We couldn't find any flights for this route and date. Try searching for a different destination or date."}
                </p>

                {isFiltered && (
                    <button
                        onClick={resetFilters}
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95 mb-10 shadow-lg shadow-indigo-600/20"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Reset All Filters
                    </button>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-2xl mx-auto border-t border-slate-100 pt-10">
                    <div className="flex gap-4 p-4 rounded-2xl bg-slate-50">
                        <div className="p-2 bg-white rounded-lg shadow-sm h-fit">
                            <Lightbulb className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                            <div className="font-bold text-slate-900 text-sm mb-1">Check nearby dates</div>
                            <div className="text-xs text-slate-500 leading-relaxed">Flight prices and availability can change significantly day-to-day.</div>
                        </div>
                    </div>
                    <div className="flex gap-4 p-4 rounded-2xl bg-slate-50">
                        <div className="p-2 bg-white rounded-lg shadow-sm h-fit">
                            <Search className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                            <div className="font-bold text-slate-900 text-sm mb-1">Try nearby airports</div>
                            <div className="text-xs text-slate-500 leading-relaxed">Consider flying into a different airport nearby for more options.</div>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
                <p className="text-slate-500 text-sm">
                    Showing <span className="font-bold text-slate-900">{filteredFlights.length}</span> flights
                </p>
                {/* Sort functionality could go here */}
            </div>

            <motion.div
                layout
                initial="hidden"
                animate="show"
                variants={{
                    hidden: { opacity: 0 },
                    show: {
                        opacity: 1,
                        transition: {
                            staggerChildren: 0.1
                        }
                    }
                }}
                className="space-y-4"
            >
                <AnimatePresence mode='popLayout'>
                    {filteredFlights.map(flight => (
                        <div key={flight.id}>
                            <FlightCard flight={flight} />
                        </div>
                    ))}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default FlightList;
