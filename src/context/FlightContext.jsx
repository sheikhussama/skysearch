import React, { createContext, useContext, useState, useMemo } from 'react';
import { searchFlights as apiSearchFlights } from '../services/api';

const FlightContext = createContext();

export const FlightProvider = ({ children }) => {
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useState({
        origin: '',
        destination: '',
        date: new Date().toISOString().split('T')[0],
        travelers: {
            adults: 1,
            children: 0,
            infants: 0
        }
    });

    const initialFilters = {
        maxPrice: 3000,
        stops: 'any',
        airlines: []
    };

    const [filters, setFilters] = useState(initialFilters);

    const resetFilters = () => setFilters(initialFilters);
    const clearResults = () => {
        setFlights([]);
        setError(null);
    };

    const searchFlights = async (params) => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiSearchFlights(params);
            setFlights(data);
            // Reset filters dependent on new data if needed
        } catch (err) {
            setError('Failed to fetch flights. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const filteredFlights = useMemo(() => {
        return flights.filter(flight => {
            // Price Check
            if (flight.price > filters.maxPrice) return false;

            // Stops Check
            if (filters.stops !== 'any') {
                if (filters.stops === '0' && flight.stops !== 0) return false;
                if (filters.stops === '1' && flight.stops !== 1) return false;
                if (filters.stops === '2+' && flight.stops < 2) return false;
            }

            // Airline Check
            if (filters.airlines.length > 0 && !filters.airlines.includes(flight.airline)) {
                return false;
            }

            return true;
        });
    }, [flights, filters]);

    const value = {
        flights,
        filteredFlights,
        loading,
        error,
        searchParams,
        setSearchParams,
        searchFlights,
        filters,
        setFilters,
        resetFilters,
        clearResults
    };

    return (
        <FlightContext.Provider value={value}>
            {children}
        </FlightContext.Provider>
    );
};

export const useFlight = () => {
    const context = useContext(FlightContext);
    if (!context) {
        throw new Error('useFlight must be used within a FlightProvider');
    }
    return context;
};
