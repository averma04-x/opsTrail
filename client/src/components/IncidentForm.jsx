
import { useState } from 'react';
import { createIncident } from '../api';

const empty = {
  title: '',
  service: '',
  severity: 'medium',
  assignee: '',
  description: '',
};

export default function IncidentForm({ onCreated }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors([]);

    try {
      await createIncident(form);
      setForm(empty);
      onCreated();
    } catch (err) {
      setErrors(err.details.length ? err.details : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Report an incident</h2>

      {errors.length > 0 && (
        <ul className="errors">
          {errors.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}

      <div className="grid">
        <label>
          Title
          <input
            name="title"
            value={form.title}
            onChange={change}
          />
        </label>

        <label>
          Service
          <input
            name="service"
            value={form.service}
            onChange={change}
            placeholder="e.g. payments"
          />
        </label>

        <label>
          Severity
          <select
            name="severity"
            value={form.severity}
            onChange={change}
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
            onChange={change}
          />
        </label>
      </div>

      <label>
        Description
        <textarea
          name="description"
          rows="3"
          value={form.description}
          onChange={change}
        />
      </label>

      <button disabled={saving}>
        {saving ? 'Saving...' : 'Create incident'}
      </button>
    </form>
  );
}
