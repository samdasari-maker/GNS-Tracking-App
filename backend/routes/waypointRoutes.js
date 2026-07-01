const { Router } = require('express');
const {
  getWaypoints, createWaypoint, updateWaypoint, deleteWaypoint,
} = require('../controllers/waypointController');

const router = Router();

router.get('/', getWaypoints);
router.post('/', createWaypoint);
router.put('/:id', updateWaypoint);
router.delete('/:id', deleteWaypoint);

module.exports = router;
