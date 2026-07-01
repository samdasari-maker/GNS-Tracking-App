const { Router } = require('express')
const {
  routeBetween,
  multiPointRoute,
  routeFromWaypoints,
  distanceMatrix,
  snapToRoad,
  matchToRoad,
  haversineDistance,
} = require('../controllers/osrmController')

const router = Router()

router.get('/route', routeBetween)
router.get('/route/multi', multiPointRoute)
router.post('/route/waypoints', routeFromWaypoints)
router.get('/table', distanceMatrix)
router.get('/nearest', snapToRoad)
router.post('/match', matchToRoad)
router.get('/distance', haversineDistance)

module.exports = router
