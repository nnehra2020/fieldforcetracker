export const geocodeAddress = async ({ street = '', city = '', state = '', postalCode = '', country = '' }) => {
  const headers = { 'Accept-Language': 'en', 'User-Agent': 'fieldforcetracker/1.0 (support@example.com)' };
  const normalize = (value) => (value || '').trim();
  const logResult = (source, res) => {
    if (res?.lat && res?.lon) {
      console.info(`[geocode] ${source} -> ${res.lat}, ${res.lon}`);
    }
  };
  const countryCodeMap = {
    'united states': 'us',
    usa: 'us',
    'united kingdom': 'gb',
    uk: 'gb',
    india: 'in'
  };
  const countryCode = countryCodeMap[normalize(country).toLowerCase()] || '';
  const fullQuery = [street, city, state, postalCode, country].filter(Boolean).join(', ');

  const mapboxToken = import.meta?.env?.VITE_MAPBOX_TOKEN || import.meta.env.VITE_MAPBOX_TOKEN;
  const locationIqKey = import.meta?.env?.VITE_LOCATIONIQ_TOKEN || import.meta.env.VITE_LOCATIONIQ_TOKEN;
  const allowNominatim = false; // disable Nominatim in browser to avoid CORS issues
  const hasLocationIq = Boolean(locationIqKey);
  const hasMapbox = Boolean(mapboxToken);
  console.info('[geocode] start', {
    hasLocationIq,
    hasMapbox,
    fullQueryLength: fullQuery.length,
    locationIqKey: locationIqKey ? 'present' : 'missing',
    mapboxToken: mapboxToken ? 'present' : 'missing'
  });

  const tryMapbox = async () => {
    if (!mapboxToken || !fullQuery) return null;
    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(fullQuery)}.json?access_token=${mapboxToken}&limit=1${countryCode ? `&country=${countryCode}` : ''}`;
      const res = await fetch(url, { headers });
      if (!res.ok) return null;
      const data = await res.json();
      const feature = data?.features?.[0];
      if (!feature?.center) return null;
      const hit = { lat: feature.center[1], lon: feature.center[0] };
      logResult('mapbox', hit);
      return hit;
    } catch (error) {
      console.error('Mapbox geocoding error:', error);
      return null;
    }
  };

  const tryLocationIQ = async () => {
    if (!locationIqKey || !fullQuery) return null;
    try {
      console.info('[geocode] calling locationiq');
      const url = `https://us1.locationiq.com/v1/search?key=${locationIqKey}&q=${encodeURIComponent(fullQuery)}&format=json&limit=1`;
      const res = await fetch(url, { headers });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data[0]) {
        logResult('locationiq', data[0]);
        return data[0];
      }
      return null;
    } catch (error) {
      console.error('LocationIQ geocoding error:', error);
      return null;
    }
  };



  // Try keyed providers
  let result = await tryMapbox();
  if (result) return result;
  result = await tryLocationIQ();
  if (result) return result;

  return null;
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return Math.round(R * c);
};
