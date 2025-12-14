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
    // amazonq-ignore-next-line
    // amazonq-ignore-next-line
    uk: 'gb',
    india: 'in'
  };
  const countryCode = countryCodeMap[normalize(country).toLowerCase()] || '';
  const fullQuery = [street, city, state, postalCode, country].filter(Boolean).join(', ');

  const mapboxToken = import.meta?.env?.VITE_MAPBOX_TOKEN;
  const locationIqKey = import.meta?.env?.VITE_LOCATIONIQ_TOKEN;
  const allowNominatim = false; // disable Nominatim in browser to avoid CORS issues
  const hasLocationIq = Boolean(locationIqKey);
  const hasMapbox = Boolean(mapboxToken);
  console.info('[geocode] start', {
    hasLocationIq,
    hasMapbox,
    fullQueryLength: fullQuery.length
  });

  const tryMapbox = async () => {
    if (!mapboxToken || !fullQuery) return null;
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(fullQuery)}.json?access_token=${mapboxToken}&limit=1${countryCode ? `&country=${countryCode}` : ''}`;
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data?.features?.[0];
    if (!feature?.center) return null;
    const hit = { lat: feature.center[1], lon: feature.center[0] };
    logResult('mapbox', hit);
    return hit;
  };

  const tryLocationIQ = async () => {
    if (!locationIqKey || !fullQuery) return null;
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
  };



  // Try keyed providers
  let result = await tryMapbox();
  if (result) return result;
  result = await tryLocationIQ();
  if (result) return result;

  return null;
};
