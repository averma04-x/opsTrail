import { updateStatus, deleteIncident } from '../api';

export default function IncidentList({
  incidents,
  loading,
  error,
  onView,
  onChanged,
}) {
  const handleStatus = async (id, status) => {
    try {
      await updateStatus(id, status);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this incident?');
    if (!confirmed) return;

    try {
      await deleteIncident(id);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p className="muted">Loading incidents...</p>;
  if (error) return <p className="errors">{error}</p>;
  if (incidents.length === 0) return <p className="muted">No incidents found.</p>;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Service</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id}>
              <td>{incident.title}</td>
              <td>{incident.service}</td>
              <td>
                <span className={`badge ${incident.severity}`}>
                  {incident.severity}
                </span>
              </td>
              <td>
                <span className={`badge ${incident.status}`}>
                  {incident.status}
                </span>
              </td>
              <td>{incident.assignee || '-'}</td>
              <td>{new Date(incident.createdAt).toLocaleDateString()}</td>
              <td>
                <div className="actions">
                  <button className="small" onClick={() => onView(incident._id)}>
                    View
                  </button>

                  {incident.status === 'open' && (
                    <button
                      className="small"
                      onClick={() => handleStatus(incident._id, 'investigating')}
                    >
                      Mark investigating
                    </button>
                  )}

                  {incident.status === 'investigating' && (
                    <button
                      className="small"
                      onClick={() => handleStatus(incident._id, 'resolved')}
                    >
                      Mark resolved
                    </button>
                  )}

                  <button
                    className="small danger"
                    onClick={() => handleDelete(incident._id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}