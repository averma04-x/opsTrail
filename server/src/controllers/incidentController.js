const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');

// Allowed status moves: current -> [next options]
const TRANSITIONS = {
  open: ['investigating'],
  investigating: ['open', 'resolved'],
  resolved: [],
};

const pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

exports.createIncident = asyncHandler(async (req, res) => {
  const data = pick(req.body, ['title', 'description', 'service', 'severity', 'assignee']);
  const incident = await Incident.create(data);
  res.status(201).json(incident);
});

exports.getIncidents = asyncHandler(async (req, res) => {
  const { status, severity, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const incidents = await Incident.find(filter).sort({ createdAt: -1 });
  res.json(incidents);
});

exports.getIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw httpError(404, 'Incident not found');
  res.json(incident);
});

exports.updateIncident = asyncHandler(async (req, res) => {
  const data = pick(req.body, ['title', 'description', 'service', 'severity', 'assignee']);
  const incident = await Incident.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!incident) throw httpError(404, 'Incident not found');
  res.json(incident);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw httpError(404, 'Incident not found');

  if (!TRANSITIONS[incident.status].includes(status)) {
    throw httpError(400, `Cannot change status from "${incident.status}" to "${status}"`);
  }
  incident.status = status;
  incident.resolvedAt = status === 'resolved' ? new Date() : undefined;
  await incident.save();
  res.json(incident);
});

exports.deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) throw httpError(404, 'Incident not found');
  res.json({ message: 'Incident deleted' });
});