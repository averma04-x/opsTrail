
const router = require('express').Router();
const c = require('../controllers/incidentController');

// Create and list incidents
router.route('/')
  .post(c.createIncident)
  .get(c.getIncidents);

// Get, update and delete an incident
router.route('/:id')
  .get(c.getIncident)
  .put(c.updateIncident)
  .delete(c.deleteIncident);

// Update incident status
router.patch('/:id/status', c.updateStatus);

module.exports = router;
