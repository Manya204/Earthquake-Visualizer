import { useState } from 'react';
import MapView from './MapView.jsx';

export default function App() {
  const [minMag, setMinMag] = useState(0);
  const [feed, setFeed] = useState('day'); 

  return (
    <div className="d-flex flex-column" style={{height: '100%'}}>
      <nav className="navbar navbar-dark bg-dark">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">Earthquake Visualizer</span>
        </div>
      </nav>

      <div className="container py-3">
        <div className="row g-3 align-items-center">
          <div className="col-auto">
            <label htmlFor="feed" className="col-form-label">Feed</label>
          </div>
          <div className="col-auto">
            <select
              id="feed"
              className="form-select"
              value={feed}
              onChange={(e) => setFeed(e.target.value)}
            >
              <option value="day">Past Day</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
            </select>
          </div>

          <div className="col-auto">
            <label htmlFor="minMag" className="col-form-label">Min Magnitude</label>
          </div>
          <div className="col-auto">
            <input
              id="minMag"
              type="number"
              step="0.1"
              className="form-control"
              style={{width: 120}}
              value={minMag}
              onChange={(e) => setMinMag(parseFloat(e.target.value || 0))}
            />
          </div>
          <div className="col-auto">
            <button className="btn btn-outline-secondary" onClick={() => setMinMag(0)}>
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="flex-grow-1" style={{ height: 'calc(100vh - 160px)' }}>
        <MapView feed={feed} minMag={minMag} />
      </div>

      <footer className="text-center py-2 bg-light small">
        Data: USGS (past day/week/month) • Map: Leaflet + OpenStreetMap
      </footer>
    </div>
  );
}
