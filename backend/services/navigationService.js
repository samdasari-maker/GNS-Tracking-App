const osrmService = require('./osrmService')
const logger = require('../utils/logger')

async function getRouteBetween(start, end, options = {}) {
  try {
    const result = await osrmService.route([start, end], options)
    if (!result?.routes?.length) {
      return { error: 'No route found' }
    }
    const leg = result.routes[0]
    return {
      distance: leg.distance,
      duration: leg.duration,
      geometry: leg.geometry,
      steps: leg.legs?.[0]?.steps || [],
      weight: leg.weight,
    }
  } catch (err) {
    logger.error(`Navigation route error: ${err.message}`)
    return { error: err.message }
  }
}

async function getMultiPointRoute(waypoints, options = {}) {
  try {
    const result = await osrmService.route(waypoints, options)
    if (!result?.routes?.length) {
      return { error: 'No route found' }
    }
    const leg = result.routes[0]
    return {
      distance: leg.distance,
      duration: leg.duration,
      geometry: leg.geometry,
      legs: leg.legs || [],
      weight: leg.weight,
    }
  } catch (err) {
    logger.error(`Multi-point route error: ${err.message}`)
    return { error: err.message }
  }
}

async function getDistanceMatrix(waypoints) {
  try {
    const result = await osrmService.table(waypoints, waypoints)
    return {
      distances: result.distances,
      durations: result.durations,
      destinations: result.destinations,
      sources: result.sources,
    }
  } catch (err) {
    logger.error(`Distance matrix error: ${err.message}`)
    return { error: err.message }
  }
}

async function snapToRoad(lon, lat) {
  try {
    const result = await osrmService.nearest(lon, lat)
    if (!result?.waypoints?.length) {
      return { error: 'No nearest point found' }
    }
    const wp = result.waypoints[0]
    return {
      lat: wp.location[1],
      lon: wp.location[0],
      distance: wp.distance,
      name: wp.name,
    }
  } catch (err) {
    logger.error(`Snap to road error: ${err.message}`)
    return { error: err.message }
  }
}

async function matchToRoad(trace) {
  try {
    const result = await osrmService.match(trace)
    if (!result?.matchings?.length) {
      return { error: 'No match found' }
    }
    const matched = result.matchings[0]
    return {
      distance: matched.distance,
      duration: matched.duration,
      geometry: matched.geometry,
      confidence: matched.confidence,
    }
  } catch (err) {
    logger.error(`Match to road error: ${err.message}`)
    return { error: err.message }
  }
}

function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = deg => deg * Math.PI / 180
  const toDeg = rad => rad * 180 / Math.PI
  const dLon = toRad(lon2 - lon1)
  const y = Math.sin(dLon) * Math.cos(toRad(lat2))
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
            Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const toRad = deg => deg * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

module.exports = {
  getRouteBetween,
  getMultiPointRoute,
  getDistanceMatrix,
  snapToRoad,
  matchToRoad,
  calculateBearing,
  calculateDistance,
}
