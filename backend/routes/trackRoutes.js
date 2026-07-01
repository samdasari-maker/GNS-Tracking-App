const { Router } = require('express');
const {
  getSoldiers, getSoldier, getOnlineCount,
  getTracks, getTrackPoints,
  getAlerts, acknowledgeAlert,
} = require('../controllers/trackController');

const router = Router();

router.get('/soldiers', getSoldiers);
router.get('/soldiers/online', getOnlineCount);
router.get('/soldiers/:deviceId', getSoldier);
router.get('/tracks', getTracks);
router.get('/tracks/:trackId/points', getTrackPoints);
router.get('/alerts', getAlerts);
router.post('/alerts/:alertId/acknowledge', acknowledgeAlert);

module.exports = router;
