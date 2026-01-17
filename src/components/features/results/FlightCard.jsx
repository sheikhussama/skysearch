import React from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

const FlightCard = ({ flight }) => {
    return (
        <motion.div
            layout
            variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0 }
            }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ y: -4, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 transition-all group cursor-pointer"
        >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">

                {/* Airline Info */}
                <div className="flex items-center gap-4 w-full md:w-1/4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center p-2 bg-slate-50 border border-slate-100 overflow-hidden">
                        <img
                            src={flight.logo}
                            alt={flight.airline}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://www.gstatic.com/images/branding/product/1x/flights_64dp.png';
                            }}
                        />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900">{flight.airline}</h3>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{flight.flightNumber}</span>
                    </div>
                </div>

                {/* Route Info */}
                <div className="flex items-center gap-8 w-full md:w-2/4 justify-center">
                    <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">{format(parseISO(flight.departureTime), 'HH:mm')}</div>
                        <div className="text-sm font-medium text-slate-500">{flight.origin}</div>
                    </div>

                    <div className="flex flex-col items-center gap-1 w-32">
                        <div className="text-xs font-medium text-slate-400">{flight.duration}</div>
                        <div className="relative w-full h-[2px] bg-slate-200 rounded-full">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-slate-200 bg-white" />
                        </div>
                        <div className="text-xs font-medium text-indigo-600">
                            {flight.stops === 0 ? 'Direct' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
                        </div>
                    </div>

                    <div className="text-left">
                        <div className="text-2xl font-bold text-slate-900">{format(parseISO(flight.arrivalTime), 'HH:mm')}</div>
                        <div className="text-sm font-medium text-slate-500">{flight.destination}</div>
                        {/* <span className="text-[10px] text-slate-400">+1 day</span> */}
                    </div>
                </div>

                {/* Price & Action */}
                <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-2 w-full md:w-1/4 text-right pl-0 md:pl-6 border-l-0 md:border-l border-slate-100 border-t md:border-t-0 pt-4 md:pt-0 mt-4 md:mt-0">
                    <div>
                        <div className="text-2xl font-extrabold text-slate-900">${flight.price}</div>
                        <div className="text-xs text-slate-500 mb-2">per traveler</div>
                    </div>
                    <button className="w-full py-2 px-4 bg-slate-900 text-white rounded-lg font-medium hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2">
                        Select <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

            </div>
        </motion.div>
    );
};

export default FlightCard;
