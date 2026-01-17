import React from 'react';
import { useFlight } from '../../../context/FlightContext';
import { SlidersHorizontal } from 'lucide-react';

const FilterSidebar = () => {
    const { filters, setFilters, flights, resetFilters } = useFlight();

    // Extract unique airlines from available flights
    const availableAirlines = [...new Set(flights.map(f => f.airline))];

    const handleStopChange = (value) => {
        setFilters(prev => ({ ...prev, stops: value }));
    };

    const handleAirlineToggle = (airline) => {
        setFilters(prev => {
            const current = prev.airlines;
            if (current.includes(airline)) {
                return { ...prev, airlines: current.filter(a => a !== airline) };
            } else {
                return { ...prev, airlines: [...current, airline] };
            }
        });
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-8 sticky top-24">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
                    <h2 className="font-bold text-slate-900">Filters</h2>
                </div>
                <button
                    onClick={resetFilters}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-wider"
                >
                    Reset
                </button>
            </div>
            {/* Stops */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Stops</h3>
                <div className="flex flex-col gap-2">
                    {['any', '0', '1', '2+'].map(val => (
                        <label key={val} className="flex items-center gap-3 cursor-pointer group">
                            <input
                                type="radio"
                                name="stops"
                                className="accent-indigo-600 w-4 h-4"
                                checked={filters.stops === val}
                                onChange={() => handleStopChange(val)}
                            />
                            <span className="text-sm text-slate-600 group-hover:text-amber-900 capitalize">
                                {val === 'any' ? 'Any Stops' : val === '0' ? 'Non-stop' : `${val} Stops`}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Max Price</h3>
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-500">$0</span>
                        <span className="text-sm font-bold text-indigo-600">${filters.maxPrice}</span>
                        <span className="text-xs font-medium text-slate-500">$3000</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="3000"
                        step="50"
                        className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
                    />
                </div>
            </div>

            {/* Airlines */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Airlines</h3>
                <div className="flex flex-col gap-2">
                    {availableAirlines.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">Available after search</span>
                    ) : (
                        availableAirlines.map(airline => (
                            <label key={airline} className="flex items-center gap-3 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="accent-indigo-600 w-4 h-4 rounded"
                                    checked={filters.airlines.includes(airline)}
                                    onChange={() => handleAirlineToggle(airline)}
                                />
                                <span className="text-sm text-slate-600 group-hover:text-slate-900">{airline}</span>
                            </label>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default FilterSidebar;
