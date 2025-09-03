import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import { useEffect, useMemo, useState } from 'react';
import { fetchEarthquakes } from './usgs.js';

export default function MapView({ feed, minMag }) {
  const center = useMemo(() => [20, 0], []);
  const [quakes, setQuakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState(null); 

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchEarthquakes(feed)
      .then(list => { if (alive) { setQuakes(list); setErr(''); } })
      .catch(e => { if (alive) setErr(e.message || 'Failed to load'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [feed]);

  const radius = (m) => Math.max(3, Math.min(18, (m || 0) * 3));
  const colorByMag = (m) => m >= 7 ? '#a00' : m >= 5 ? '#d33' : m >= 3 ? '#e67e22' : '#2e86de';
  const filtered = quakes.filter(q => (q.mag ?? 0) >= (minMag || 0));

  return (
    <>
      <MapContainer
        center={center}
        zoom={2}
        style={{ height: '100%', width: '100%' }}
        worldCopyJump
        scrollWheelZoom
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filtered.map(q => (
          <CircleMarker
            key={q.id}
            center={[q.lat, q.lon]}
            radius={radius(q.mag)}
            pathOptions={{ color: colorByMag(q.mag), fillOpacity: 0.6 }}
            eventHandlers={{ click: () => setSelected(q) }}  
          >
            <Tooltip direction="top" offset={[0, -4]} opacity={0.9}>
              {q.place || 'Unknown location'}
            </Tooltip>

            <Popup>
              <div style={{minWidth: 220}}>
                <strong>{q.place}</strong>
                <div>Mag: {q.mag ?? 'N/A'} | Depth: {Math.round(q.depth)} km</div>
                <div>Time: {new Date(q.time).toUTCString()}</div>
                <a href={q.url} target="_blank" rel="noreferrer">USGS details</a>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        <div className="leaflet-bottom leaflet-left">
          <div className="p-2 bg-light border rounded small">
            <div><span style={{color:'#2e86de'}}>●</span> Mag &lt; 3</div>
            <div><span style={{color:'#e67e22'}}>●</span> Mag 3–5</div>
            <div><span style={{color:'#d33'}}>●</span> Mag 5–7</div>
            <div><span style={{color:'#a00'}}>●</span> Mag ≥ 7</div>
          </div>
        </div>

        {loading && (
          <div className="leaflet-top leaflet-right">
            <div className="p-2 bg-light border rounded shadow-sm">Loading…</div>
          </div>
        )}
        {err && !loading && (
          <div className="leaflet-top leaflet-right">
            <div className="p-2 bg-danger text-white border rounded shadow-sm">{err}</div>
          </div>
        )}
      </MapContainer>

      <div className={`quake-sheet ${selected ? 'show' : ''}`}>
        {selected && (
          <div className="content">
            <div className="d-flex justify-content-between align-items-start">
              <h6 className="mb-2">{selected.place}</h6>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            <div className="small text-muted">{new Date(selected.time).toUTCString()}</div>
            <div className="mt-2">
              <div><strong>Magnitude:</strong> {selected.mag ?? 'N/A'}</div>
              <div><strong>Depth:</strong> {Math.round(selected.depth)} km</div>
              <div><strong>Coords:</strong> {selected.lat.toFixed(3)}, {selected.lon.toFixed(3)}</div>
            </div>
            <a className="btn btn-sm btn-primary mt-3" href={selected.url} target="_blank" rel="noreferrer">
              USGS details
            </a>
          </div>
        )}
      </div>
    </>
  );
}
