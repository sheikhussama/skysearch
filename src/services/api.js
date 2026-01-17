import axios from 'axios';

// Amadeus API configuration
const AMADEUS_BASE_URL = 'https://test.api.amadeus.com/v1';
const CLIENT_ID = import.meta.env.VITE_AMADEUS_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_AMADEUS_CLIENT_SECRET;

let accessToken = null;

// Function to get or refresh Amadeus access token
const getAccessToken = async () => {
  if (accessToken) return accessToken;

  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);

    const response = await axios.post('https://test.api.amadeus.com/v1/security/oauth2/token', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    accessToken = response.data.access_token;

    // Auto-reset token before expiry (Amadeus tokens usually last 30 mins)
    setTimeout(() => {
      accessToken = null;
    }, (response.data.expires_in - 60) * 1000);

    return accessToken;
  } catch (error) {
    console.error('Error fetching Amadeus token:', error);
    throw new Error('Could not authenticate with Amadeus');
  }
};

export const searchFlights = async (params) => {
  try {
    const token = await getAccessToken();
    const response = await axios.get('https://test.api.amadeus.com/v2/shopping/flight-offers', {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        originLocationCode: params.origin,
        destinationLocationCode: params.destination,
        departureDate: params.date,
        adults: params.travelers?.adults || 1,
        children: params.travelers?.children || 0,
        infants: params.travelers?.infants || 0,
        max: 20,
        currencyCode: 'USD'
      }
    });

    // Map Amadeus response to our app's flight model
    if (!response.data || !response.data.data || response.data.data.length === 0) {
      return [];
    }
    return response.data.data.map(offer => {
      const itinerary = offer.itineraries[0];
      const segment = itinerary.segments[0];
      const carrierCode = segment.carrierCode;

      return {
        id: offer.id,
        airline: carrierCode,
        flightNumber: `${carrierCode}${segment.number}`,
        origin: segment.departure.iataCode,
        destination: segment.arrival.iataCode,
        departureTime: segment.departure.at,
        arrivalTime: segment.arrival.at,
        duration: itinerary.duration.replace('PT', '').toLowerCase(),
        stops: segment.numberOfStops || 0,
        price: Math.round(parseFloat(offer.price.total)),
        logo: `https://pics.avs.io/200/200/${carrierCode}.png`
      };
    });
  } catch (error) {
    console.error('Flight search error:', error);
    // If it's a 401, clear token and retry once might be good, but keeping it simple for now
    throw error;
  }
};

export const searchLocations = async (subString) => {
  if (!subString || subString.length < 2) return [];
  try {
    const token = await getAccessToken();
    const response = await axios.get('https://test.api.amadeus.com/v1/reference-data/locations', {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        keyword: subString,
        subType: 'CITY,AIRPORT'
      }
    });

    return response.data.data.map(location => ({
      name: location.name,
      cityName: location.address?.cityName,
      countryName: location.address?.countryName,
      iataCode: location.iataCode,
      subType: location.subType,
      label: `${location.name} (${location.iataCode})`,
      value: location.iataCode
    }));
  } catch (error) {
    console.error('Location search error:', error);
    return [];
  }
};

export const searchNearbyAirports = async (latitude, longitude) => {
  try {
    const token = await getAccessToken();
    const response = await axios.get('https://test.api.amadeus.com/v1/reference-data/locations/airports', {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        latitude,
        longitude
      }
    });

    return response.data.data.map(location => ({
      name: location.name,
      iataCode: location.iataCode,
      cityName: location.address?.cityName,
      countryName: location.address?.countryName,
      label: `${location.name} (${location.iataCode})`,
      value: location.iataCode,
      subType: 'AIRPORT'
    }));
  } catch (error) {
    console.error('Nearby airports error:', error);
    return [];
  }
};

export const getPriceTrends = async () => {
  // In a real frontend-only demo, we'll continue using mock trends 
  // as Amadeus price analysis APIs are often separate and restricted in test
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { date: '2023-11-01', price: 600 },
        { date: '2023-11-05', price: 550 },
        { date: '2023-11-10', price: 700 },
        { date: '2023-11-15', price: 650 },
        { date: '2023-11-20', price: 580 },
        { date: '2023-11-25', price: 720 },
        { date: '2023-11-30', price: 800 },
      ])
    }, 400);
  });
};
