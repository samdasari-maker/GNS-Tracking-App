const navigationService = require('../services/navigationService')

async function routeBetween(req, res) {
  try {
    const { origin, destination, alternatives, steps, geometries, overview } = req.query
    if (!origin || !destination) {
      return res.status(400).json({ error: 'origin and destination required (lat,lon)' })
    }
    const parse = (s) => {
      const [lat, lon] = s.split(',').map(Number)
      return { lat, lon }
    }
    const start = parse(origin)
    const end = parse(destination)
    if (isNaN(start.lat) || isNaN(start.lon) || isNaN(end.lat) || isNaN(end.lon)) {
      return res.status(400).json({ error: 'Invalid coordinates' })
    }
    const result = await navigationService.getRouteBetween(start, end, {
      alternatives: alternatives === 'true',
      steps: steps !== 'false',
      geometries: geometries || 'geojson',
      overview: overview || 'full',
    })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function multiPointRoute(req, res) {
  try {
    const { points, ...opts } = req.query
    if (!points || !Array.isArray(points)) {
      return res.status(400).json({ error: 'points array required' })
    }
    const waypoints = points.map(p => ({ lat: p.lat, lon: p.lon }))
    const result = await navigationService.getMultiPointRoute(waypoints, {
      alternatives: opts.alternatives === 'true',
      steps: opts.steps !== 'false',
      geometries: opts.geometries || 'geojson',
      overview: opts.overview || 'full',
    })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function routeFromWaypoints(req, res) {
  try {
    const { ids } = req.body
    if (!ids || !Array.isArray(ids) || ids.length < 2) {
      return res.status(400).json({ error: 'ids array with at least 2 waypoint IDs required' })
    }
    const { getDatabase } = require('../config/database')
    const db = getDatabase()
    const placeholders = ids.map(() => '?').join(',')
    const waypoints = await db.all(
      `SELECT id, latitude as lat, longitude as lon FROM waypoints WHERE id IN (${placeholders}) ORDER BY id`,
      ...ids
    )
    if (waypoints.length < 2) {
      return res.status(400).json({ error: 'Not enough valid waypoints' })
    }
    const ordered = ids.map(id => waypoints.find(w => w.id === id)).filter(Boolean)
    const result = await navigationService.getMultiPointRoute(ordered)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function distanceMatrix(req, res) {
  try {
    const { points } = req.query
    if (!points) return res.status(400).json({ error: 'points required' })
    const parsed = JSON.parse(points).map(p => ({ lat: p.lat, lon: p.lon }))
    const result = await navigationService.getDistanceMatrix(parsed)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function snapToRoadHandler(req, res) {
  try {
    const { lon, lat } = req.query
    if (lon == null || lat == null) {
      return res.status(400).json({ error: 'lon and lat required' })
    }
    const result = await navigationService.snapToRoad(parseFloat(lon), parseFloat(lat))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function matchToRoadHandler(req, res) {
  try {
    const { trace } = req.body
    if (!trace || !Array.isArray(trace) || trace.length < 2) {
      return res.status(400).json({ error: 'trace array with at least 2 points required' })
    }
    const result = await navigationService.matchToRoad(trace)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

async function haversineDistance(req, res) {
  try {
    const { lat1, lon1, lat2, lon2 } = req.query
    if ([lat1, lon1, lat2, lon2].some(v => v == null)) {
      return res.status(400).json({ error: 'lat1, lon1, lat2, lon2 required' })
    }
    const distance = navigationService.calculateDistance(
      parseFloat(lat1), parseFloat(lon1),
      parseFloat(lat2), parseFloat(lon2)
    )
    const bearing = navigationService.calculateBearing(
      parseFloat(lat1), parseFloat(lon1),
      parseFloat(lat2), parseFloat(lon2)
    )
    res.json({ distance_m: Math.round(distance), bearing_deg: Math.round(bearing) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = {
  routeBetween,
  multiPointRoute,
  routeFromWaypoints,
  distanceMatrix,
  snapToRoad: snapToRoadHandler,
  matchToRoad: matchToRoadHandler,
  haversineDistance,
}
