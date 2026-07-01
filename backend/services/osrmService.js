const http = require('http')
const logger = require('../utils/logger')

const OSRM_HOST = process.env.OSRM_HOST || 'localhost'
const OSRM_PORT = parseInt(process.env.OSRM_PORT) || 5000
const OSRM_PROFILE = process.env.OSRM_PROFILE || 'driving'

let osrmAvailable = false

function init() {
  return new Promise((resolve) => {
    const req = http.get(`http://${OSRM_HOST}:${OSRM_PORT}/health`, (res) => {
      osrmAvailable = res.statusCode === 200
      if (osrmAvailable) {
        logger.info(`OSRM server online at ${OSRM_HOST}:${OSRM_PORT}`)
      } else {
        logger.warn('OSRM server returned non-200, using fallback routing')
      }
      resolve(osrmAvailable)
    })
    req.on('error', (err) => {
      osrmAvailable = false
      logger.warn(`OSRM server not reachable (${err.message}), using fallback routing`)
      resolve(false)
    })
    req.setTimeout(2000, () => {
      req.destroy()
      osrmAvailable = false
      logger.warn('OSRM server timed out, using fallback routing')
      resolve(false)
    })
  })
}

function osrmRequest(endpoint, queryParams) {
  return new Promise((resolve, reject) => {
    if (!osrmAvailable) {
      return reject(new Error('OSRM not available'))
    }
    const qs = Object.entries(queryParams)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&')
    const path = `/${OSRM_PROFILE}/${endpoint}${qs ? '?' + qs : ''}`

    http.get(`http://${OSRM_HOST}:${OSRM_PORT}${path}`, (res) => {
      let body = ''
      res.on('data', chunk => body += chunk)
      res.on('end', () => {
        try {
          resolve(JSON.parse(body))
        } catch (e) {
          reject(new Error(`Invalid OSRM response: ${body.slice(0, 200)}`))
        }
      })
    }).on('error', reject)
  })
}

function formatCoords(waypoints) {
  return waypoints.map(w => `${w.lon},${w.lat}`).join(';')
}

async function route(waypoints, options = {}) {
  try {
    const result = await osrmRequest('route/v1/driving', {
      coordinates: formatCoords(waypoints),
      alternatives: options.alternatives || false,
      steps: options.steps !== false,
      geometries: options.geometries || 'geojson',
      overview: options.overview || 'full',
      continue_straight: options.continue_straight,
    })
    return result
  } catch (err) {
    if (!osrmAvailable) return fallbackRoute(waypoints)
    throw err
  }
}

async function nearest(lon, lat) {
  try {
    const result = await osrmRequest('nearest/v1/driving', {
      coordinates: `${lon},${lat}`,
      number: 1,
    })
    return result
  } catch (err) {
    throw err
  }
}

async function table(sources, destinations) {
  try {
    const all = [...sources, ...destinations]
    const srcIndices = sources.map((_, i) => i).join(';')
    const dstIndices = destinations.map((_, i) => sources.length + i).join(';')
    const result = await osrmRequest('table/v1/driving', {
      coordinates: formatCoords(all),
      sources: srcIndices,
      destinations: dstIndices,
    })
    return result
  } catch (err) {
    if (!osrmAvailable) return fallbackTable(sources, destinations)
    throw err
  }
}

async function match(trace, options = {}) {
  try {
    const result = await osrmRequest('match/v1/driving', {
      coordinates: formatCoords(trace),
      steps: options.steps !== false,
      geometries: options.geometries || 'geojson',
      overview: options.overview || 'full',
    })
    return result
  } catch (err) {
    if (!osrmAvailable) return fallbackMatch(trace)
    throw err
  }
}

function toRad(deg) { return deg * Math.PI / 180 }
function toDeg(rad) { return rad * 180 / Math.PI }

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function bearing(lat1, lon1, lat2, lon2) {
  const dLon = toRad(lon2 - lon1)
  const y = Math.sin(dLon) * Math.cos(toRad(lat2))
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
            Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

function fallbackRoute(waypoints) {
  const coords = waypoints.map(w => [w.lon, w.lat])
  let totalDist = 0
  const segmentDist = []
  for (let i = 1; i < waypoints.length; i++) {
    const d = haversine(waypoints[i - 1].lat, waypoints[i - 1].lon, waypoints[i].lat, waypoints[i].lon)
    totalDist += d
    segmentDist.push(d)
  }
  const duration = totalDist / 8.33
  const lineCoords = coords
  return {
    code: 'Ok',
    routes: [{
      distance: totalDist,
      duration: duration,
      geometry: { type: 'LineString', coordinates: lineCoords },
      legs: waypoints.slice(0, -1).map((wp, i) => ({
        distance: segmentDist[i],
        duration: segmentDist[i] / 8.33,
        steps: [{
          distance: segmentDist[i],
          duration: segmentDist[i] / 8.33,
          maneuver: { location: [wp.lon, wp.lat], bearing_before: 0, bearing_after: 0 },
          name: 'Direct path',
        }],
      })),
      weight: totalDist,
    }],
    waypoints: waypoints.map((wp, i) => ({
      location: [wp.lon, wp.lat],
      name: 'Fallback',
      distance: 0,
    })),
  }
}

function fallbackTable(sources, destinations) {
  const dists = sources.map(s => destinations.map(d =>
    haversine(s.lat, s.lon, d.lat, d.lon)
  ))
  const durs = dists.map(row => row.map(d => d / 8.33))
  return {
    code: 'Ok',
    distances: dists,
    durations: durs,
    sources: sources.map(s => ({ location: [s.lon, s.lat] })),
    destinations: destinations.map(d => ({ location: [d.lon, d.lat] })),
  }
}

function fallbackMatch(trace) {
  const dist = haversine(trace[0].lat, trace[0].lon, trace[trace.length - 1].lat, trace[trace.length - 1].lon)
  const coords = trace.map(w => [w.lon, w.lat])
  return {
    code: 'Ok',
    matchings: [{
      distance: dist,
      duration: dist / 8.33,
      geometry: { type: 'LineString', coordinates: coords },
      confidence: 0.5,
    }],
    tracepoints: trace.map(() => ({ location: [0, 0], name: 'Fallback' })),
  }
}

module.exports = { init, route, nearest, table, match }
