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

  const mapboxToken = import.meta?.env?.VITE_MAPBOX_TOKEN;
  const locationIqKey =
    import.meta?.env?.VITE_LOCATIONIQ_TOKEN ||
    (typeof window !== 'undefined' ? window.__LOCATIONIQ_TOKEN__ : undefined) ||
    'pk.f1b84d2a0af14e8ebf29ea86191d9ee9'; // fallback to provided key to avoid env misses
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

  const tryNominatim = async (paramsObj) => {
    const params = new URLSearchParams({
      format: 'json',
      limit: '1',
      addressdetails: '1',
      ...paramsObj
    });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data[0]) {
      logResult('nominatim', data[0]);
      return data[0];
    }
    return null;
  };

  const tryFreeform = async (query, extra = '') => {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1${extra}&q=${encodeURIComponent(query)}`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data[0]) {
      logResult('nominatim-freeform', data[0]);
      return data[0];
    }
    return null;
  };

  const structuredPayload = {
    street: normalize(street),
    city: normalize(city),
    state: normalize(state),
    postalcode: normalize(postalCode),
    country: normalize(country),
    countrycodes: countryCode || undefined
  };

  // 0) Prefer keyed providers if available
  let result = await tryMapbox();
  if (result) return result;
  result = await tryLocationIQ();
  if (result) return result;

  const mid = [street, city, postalCode].filter(Boolean).join(', ');
  const cityState = [city, state, country].filter(Boolean).join(', ');

  // Nominatim and maps.co disabled in browser; rely on keyed providers only

  return null;
};
