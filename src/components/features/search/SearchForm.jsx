import React, { useState } from 'react';
import { Calendar, MapPin, Search, Users, ArrowRight, Plane, Minus, Plus, ChevronDown } from 'lucide-react';
import { useFlight } from '../../../context/FlightContext';
import { searchLocations, searchNearbyAirports } from '../../../services/api';
import { clsx } from 'clsx';
import { toast } from 'react-hot-toast';

const SearchForm = ({ className }) => {
    const { searchParams, setSearchParams, searchFlights } = useFlight();

    // Local state for animation/validation effects
    const [focusedField, setFocusedField] = useState(null);
    const [suggestions, setSuggestions] = useState({ from: [], to: [] });
    const [isSearching, setIsSearching] = useState({ from: false, to: false });
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
    const [displayValues, setDisplayValues] = useState({
        from: searchParams.origin || '',
        to: searchParams.destination || ''
    });

    const handleLocationSearch = async (field, query) => {
        setDisplayValues(prev => ({ ...prev, [field]: query }));
        setActiveSuggestionIndex(-1); // Reset index on new search

        if (query.length >= 2) {
            setIsSearching(prev => ({ ...prev, [field]: true }));
            try {
                const results = await searchLocations(query);
                setSuggestions(prev => ({ ...prev, [field]: results }));
            } catch (error) {
                console.error("Search error", error);
                toast.error("Failed to fetch location suggestions");
            } finally {
                setIsSearching(prev => ({ ...prev, [field]: false }));
            }
        } else {
            setSuggestions(prev => ({ ...prev, [field]: [] }));
        }
    };

    const selectSuggestion = (field, suggestion) => {
        setDisplayValues(prev => ({ ...prev, [field]: `${suggestion.name} (${suggestion.iataCode})` }));
        updateParam(field === 'from' ? 'origin' : 'destination', suggestion.iataCode);
        setSuggestions(prev => ({ ...prev, [field]: [] }));
        setActiveSuggestionIndex(-1);
    };

    const handleKeyDown = (e, field) => {
        const fieldSuggestions = suggestions[field];
        if (!fieldSuggestions.length) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveSuggestionIndex(prev =>
                prev < fieldSuggestions.length - 1 ? prev + 1 : prev
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveSuggestionIndex(prev => (prev > 0 ? prev - 1 : -1));
        } else if (e.key === 'Enter' && activeSuggestionIndex >= 0) {
            e.preventDefault();
            selectSuggestion(field, fieldSuggestions[activeSuggestionIndex]);
        } else if (e.key === 'Escape') {
            setFocusedField(null);
        }
    };

    const detectLocation = () => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const airports = await searchNearbyAirports(latitude, longitude);
                    if (airports.length > 0) {
                        selectSuggestion('from', airports[0]);
                    }
                } catch (error) {
                    console.error("Error detecting location", error);
                }
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const origin = searchParams?.origin || '';
        const destination = searchParams?.destination || '';

        // Validation: Expect 3-letter code in searchParams (set by selectSuggestion)
        if (origin.length !== 3 || destination.length !== 3) {
            toast.error("Please select a location from the suggestions.");
            return;
        }

        try {
            await searchFlights(searchParams);
            const resultsSection = document.getElementById('results-section');
            if (resultsSection) resultsSection.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            toast.error("Failed to search flights. Please try again.");
        }
    };

    const updateParam = (key, value) => {
        setSearchParams(prev => ({ ...prev, [key]: value }));
    };

    return (
        <form onSubmit={handleSubmit} className={clsx("w-full max-w-4xl mx-auto", className)}>
            <div className="bg-white rounded-2xl shadow-xl shadow-indigo-900/10 p-2 grid grid-cols-1 md:grid-cols-12 gap-2 relative">

                {/* Origin */}
                <div className={clsx(
                    "md:col-span-3 border rounded-xl transition-all duration-200 relative",
                    focusedField === 'from' ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300"
                )}
                >
                    <div className="absolute top-2.5 left-3 text-slate-400 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <button
                            type="button"
                            onClick={detectLocation}
                            className="p-1 hover:bg-slate-100 rounded text-indigo-600 transition-colors"
                            title="Detect my location"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </button>
                    </div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider absolute top-2 left-14">From</label>
                    <input
                        type="text"
                        className="w-full h-full pl-14 pt-5 pb-2 pr-3 text-slate-900 font-medium placeholder:text-slate-300 outline-none text-base border-none bg-transparent"
                        placeholder="City or Airport"
                        value={displayValues.from}
                        onChange={(e) => handleLocationSearch('from', e.target.value)}
                        onFocus={() => setFocusedField('from')}
                        onBlur={() => setTimeout(() => setFocusedField(null), 200)}
                        onKeyDown={(e) => handleKeyDown(e, 'from')}
                    />
                    {focusedField === 'from' && (suggestions.from.length > 0 || isSearching.from) && (
                        <div className="absolute top-full left-0 w-full bg-white border border-slate-200 rounded-xl mt-1 shadow-2xl z-50 py-2 max-h-80 overflow-y-auto min-w-[300px]">
                            {isSearching.from && (
                                <div className="px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                    Searching...
                                </div>
                            )}
                            {!isSearching.from && suggestions.from.map((s, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={clsx(
                                        "w-full text-left px-4 py-3 transition-colors flex items-center justify-between group border-b border-slate-50 last:border-none",
                                        activeSuggestionIndex === i ? "bg-indigo-50" : "hover:bg-slate-50"
                                    )}
                                    onClick={() => selectSuggestion('from', s)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={clsx(
                                            "p-2 rounded-lg transition-colors",
                                            activeSuggestionIndex === i ? "bg-indigo-100" : "bg-slate-100 group-hover:bg-indigo-100"
                                        )}>
                                            {s.subType === 'AIRPORT' ? (
                                                <Plane className={clsx("w-4 h-4", activeSuggestionIndex === i ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600")} />
                                            ) : (
                                                <MapPin className={clsx("w-4 h-4", activeSuggestionIndex === i ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600")} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-900 leading-tight">{s.name}</div>
                                            <div className="text-xs text-slate-500 uppercase">{s.cityName}, {s.countryName}</div>
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-wider">
                                        {s.iataCode}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Destination */}
                <div className={clsx(
                    "md:col-span-3 border rounded-xl transition-all duration-200 relative",
                    focusedField === 'to' ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300"
                )}
                >
                    <div className="absolute top-2.5 left-3 text-slate-400">
                        <MapPin className="w-4 h-4" />
                    </div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider absolute top-2 left-9">To</label>
                    <input
                        type="text"
                        className="w-full h-full pl-9 pt-5 pb-2 pr-3 text-slate-900 font-medium placeholder:text-slate-300 outline-none text-base border-none bg-transparent"
                        placeholder="City or Airport"
                        value={displayValues.to}
                        onChange={(e) => handleLocationSearch('to', e.target.value)}
                        onFocus={() => setFocusedField('to')}
                        onBlur={() => setTimeout(() => setFocusedField(null), 200)}
                        onKeyDown={(e) => handleKeyDown(e, 'to')}
                    />
                    {focusedField === 'to' && (suggestions.to.length > 0 || isSearching.to) && (
                        <div className="absolute top-full left-0 w-full bg-white border border-slate-200 rounded-xl mt-1 shadow-2xl z-50 py-2 max-h-80 overflow-y-auto min-w-[300px]">
                            {isSearching.to && (
                                <div className="px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                    Searching...
                                </div>
                            )}
                            {!isSearching.to && suggestions.to.map((s, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={clsx(
                                        "w-full text-left px-4 py-3 transition-colors flex items-center justify-between group border-b border-slate-50 last:border-none",
                                        activeSuggestionIndex === i ? "bg-indigo-50" : "hover:bg-slate-50"
                                    )}
                                    onClick={() => selectSuggestion('to', s)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={clsx(
                                            "p-2 rounded-lg transition-colors",
                                            activeSuggestionIndex === i ? "bg-indigo-100" : "bg-slate-100 group-hover:bg-indigo-100"
                                        )}>
                                            {s.subType === 'AIRPORT' ? (
                                                <Plane className={clsx("w-4 h-4", activeSuggestionIndex === i ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600")} />
                                            ) : (
                                                <MapPin className={clsx("w-4 h-4", activeSuggestionIndex === i ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600")} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-900 leading-tight">{s.name}</div>
                                            <div className="text-xs text-slate-500 uppercase">{s.cityName}, {s.countryName}</div>
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-wider">
                                        {s.iataCode}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Date */}
                <div className={clsx(
                    "md:col-span-2 border rounded-xl overflow-hidden transition-all duration-200 relative",
                    focusedField === 'date' ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300"
                )}
                >
                    <div className="absolute top-2.5 left-3 text-slate-400">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider absolute top-2 left-9">Departure</label>
                    <input
                        type="date"
                        className="w-full h-full pl-9 pt-5 pb-2 pr-3 text-slate-900 font-medium placeholder:text-slate-300 outline-none text-sm border-none bg-transparent"
                        value={searchParams.date}
                        onChange={(e) => updateParam('date', e.target.value)}
                        onFocus={() => setFocusedField('date')}
                        onBlur={() => setFocusedField(null)}
                    />
                </div>

                {/* Passengers */}
                <div className={clsx(
                    "md:col-span-2 border rounded-xl transition-all duration-200 relative",
                    focusedField === 'passengers' ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300"
                )}
                >
                    <button
                        type="button"
                        className="w-full h-full pl-9 pt-5 pb-2 pr-3 text-left relative"
                        onClick={() => setFocusedField(focusedField === 'passengers' ? null : 'passengers')}
                    >
                        <div className="absolute top-2.5 left-3 text-slate-400">
                            <Users className="w-4 h-4" />
                        </div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider absolute top-2 left-9 pointer-events-none">Travelers</label>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-900 font-medium text-sm">
                                {searchParams.travelers.adults + searchParams.travelers.children + searchParams.travelers.infants} {(searchParams.travelers.adults + searchParams.travelers.children + searchParams.travelers.infants) === 1 ? 'Traveler' : 'Travelers'}
                            </span>
                            <ChevronDown className={clsx("w-4 h-4 text-slate-400 transition-transform", focusedField === 'passengers' && "rotate-180")} />
                        </div>
                    </button>

                    {focusedField === 'passengers' && (
                        <div className="absolute top-full right-0 w-full md:min-w-[280px] bg-white border border-slate-200 rounded-2xl mt-1 shadow-2xl z-50 p-5 space-y-4">
                            {/* Adult Counter */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold text-slate-900 text-sm">Adults</div>
                                    <div className="text-[10px] text-slate-400">Age 12+</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.adults <= 1}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, adults: searchParams.travelers.adults - 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-bold text-slate-900 min-w-[20px] text-center">{searchParams.travelers.adults}</span>
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.adults >= 9}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, adults: searchParams.travelers.adults + 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-colors"
                                    >
                                        <Plus className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>

                            {/* Children Counter */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold text-slate-900 text-sm">Children</div>
                                    <div className="text-[10px] text-slate-400">Age 2-12</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.children <= 0}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, children: searchParams.travelers.children - 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-bold text-slate-900 min-w-[20px] text-center">{searchParams.travelers.children}</span>
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.children >= 9}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, children: searchParams.travelers.children + 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-colors"
                                    >
                                        <Plus className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>

                            {/* Infants Counter */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold text-slate-900 text-sm">Infants</div>
                                    <div className="text-[10px] text-slate-400">Under 2</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.infants <= 0}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, infants: searchParams.travelers.infants - 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-bold text-slate-900 min-w-[20px] text-center">{searchParams.travelers.infants}</span>
                                    <button
                                        type="button"
                                        disabled={searchParams.travelers.infants >= searchParams.travelers.adults}
                                        onClick={() => updateParam('travelers', { ...searchParams.travelers, infants: searchParams.travelers.infants + 1 })}
                                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-colors"
                                        title={searchParams.travelers.infants >= searchParams.travelers.adults ? "One infant per adult maximum" : ""}
                                    >
                                        <Plus className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setFocusedField(null)}
                                    className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                                >
                                    Apply Travelers
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Search Button */}
                <div className="md:col-span-2">
                    <button
                        type="submit"
                        className="w-full h-full min-h-[60px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        <Search className="w-5 h-5" />
                        <span>Search</span>
                    </button>
                </div>

            </div>
        </form>
    );
};

export default SearchForm;
