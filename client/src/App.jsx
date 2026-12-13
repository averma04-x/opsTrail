import { useEffect, useState } from 'react';
import { getIncidents } from './api';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';
import IncidentDetails from './components/IncidentDetails';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    q: '',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');

    try {
      setIncidents(await getIncidents(filters));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filters]);

  const setFilter = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="container">
      <header>
        <h1>OpsTrail</h1>
        <p className="muted">
          Incident tracking for engineering teams
        </p>
      </header>

      {selectedIncidentId ? (
        <IncidentDetails
          incidentId={selectedIncidentId}
          onBack={() => setSelectedIncidentId(null)}
        />
      ) : (
        <>
          <IncidentForm onCreated={load} />

          <div className="card">
            <div className="filters">
              <input
                name="q"
                placeholder="Search title..."
                value={filters.q}
                onChange={setFilter}
              />

              <select
                name="status"
                value={filters.status}
                onChange={setFilter}
              >
                <option value="">All statuses</option>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                name="severity"
                value={filters.severity}
                onChange={setFilter}
              >
                <option value="">All severities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <IncidentList
              incidents={incidents}
              loading={loading}
              error={error}
              onView={setSelectedIncidentId}
              onChanged={load}
            />
          </div>
        </>
      )}
    </div>
  );
}