// Làm tròn số thập phân => roundTo(0.35467, 3) // 0.3
function roundTo(value: any, decimals = 2) {
  try {
    if (typeof value === 'boolean' || typeof value === 'string') {
      return value
    } else if (typeof value === 'number') {
      const factor = Math.pow(10, decimals) // 180^decimals
      return Math.round(value * factor) / factor
    } else {
      return value
    }
  } catch (err) {
    return null
  }
}

export { roundTo }
