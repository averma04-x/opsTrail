import { useEffect, useState } from 'react';
import { getIncident, updateIncident, updateStatus } from '../api';

export default function IncidentDetails({ incidentId, onBack, onUpdated }) {
  const [incident, setIncident] = useState(null);
  const [form, setForm] = useState({
    title: '',
    service: '',
    severity: 'medium',
    assignee: '',
    description: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadIncident = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getIncident(incidentId);
        setIncident(data);

        setForm({
          title: data.title || '',
          service: data.service || '',
          severity: data.severity || 'medium',
          assignee: data.assignee || '',
          description: data.description || '',
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadIncident();
  }, [incidentId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updated = await updateIncident(incidentId, form);

      setIncident(updated);
      setEditing(false);
      setSuccess('Incident updated successfully.');

      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updated = await updateStatus(incidentId, status);

      setIncident(updated);
      setSuccess(`Status changed to ${status}.`);

      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card">Loading incident details...</div>;
  }

  if (error && !incident) {
    return (
      <div className="card">
        <p className="errors">{error}</p>
        <button onClick={onBack}>Back to incidents</button>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="card">
        <p>Incident not found.</p>
        <button onClick={onBack}>Back to incidents</button>
      </div>
    );
  }

  return (
    <div className="card">
      <button onClick={onBack}>Back to incidents</button>

      <h2 style={{ marginTop: '20px' }}>
        {editing ? 'Edit Incident' : incident.title}
      </h2>

      {error && <p className="errors">{error}</p>}
      {success && <p>{success}</p>}

      {editing ? (
        <form onSubmit={handleSave}>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Service
            <input
              name="service"
              value={form.service}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Severity
            <select
              name="severity"
              value={form.severity}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>

          <label>
            Assignee
            <input
              name="assignee"
              value={form.assignee}
              onChange={handleChange}
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            type="button"
            style={{ marginLeft: '10px' }}
            onClick={() => {
              setEditing(false);
              setError('');
            }}
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <p>{incident.description || 'No description provided.'}</p>

          <div className="grid">
            <div>
              <strong>Service</strong>
              <p>{incident.service}</p>
            </div>

            <div>
              <strong>Severity</strong>
              <p>
                <span className={`badge ${incident.severity}`}>
                  {incident.severity}
                </span>
              </p>
            </div>

            <div>
              <strong>Status</strong>
              <p>
                <span className={`badge ${incident.status}`}>
                  {incident.status}
                </span>
              </p>
            </div>

            <div>
              <strong>Assignee</strong>
              <p>{incident.assignee || 'Unassigned'}</p>
            </div>

            <div>
              <strong>Created</strong>
              <p>{new Date(incident.createdAt).toLocaleString()}</p>
            </div>

            <div>
              <strong>Last Updated</strong>
              <p>{new Date(incident.updatedAt).toLocaleString()}</p>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button
              onClick={() => setEditing(true)}
              disabled={saving}
            >
              Edit Incident
            </button>

            {incident.status === 'open' && (
              <button
                style={{ marginLeft: '10px' }}
                onClick={() => handleStatusChange('investigating')}
                disabled={saving}
              >
                Start Investigation
              </button>
            )}

            {incident.status === 'investigating' && (
              <>
                <button
                  style={{ marginLeft: '10px' }}
                  onClick={() => handleStatusChange('resolved')}
                  disabled={saving}
                >
                  Resolve Incident
                </button>

                <button
                  style={{ marginLeft: '10px' }}
                  onClick={() => handleStatusChange('open')}
                  disabled={saving}
                >
                  Reopen Incident
                </button>
              </>
            )}

            {incident.status === 'resolved' && (
              <p className="muted">
                This incident is resolved. No further status changes are allowed.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}