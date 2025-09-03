const FEEDS = {
  day:  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
  week: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson',
  month:'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson',
};

export async function fetchEarthquakes(feed = 'day') {
  const res = await fetch(FEEDS[feed]);
  if (!res.ok) throw new Error('Network error fetching USGS feed');
  const data = await res.json();
  return (data.features || []).map(f => {
    const [lon, lat, depth] = f.geometry?.coordinates || [0,0,0];
    return {
      id: f.id,
      lat, lon, depth,
      mag: f.properties?.mag ?? 0,
      place: f.properties?.place ?? 'Unknown',
      time: f.properties?.time ?? 0,
      url: f.properties?.url ?? '#',
    };
  });
}
