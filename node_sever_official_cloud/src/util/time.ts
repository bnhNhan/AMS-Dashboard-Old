const getDate = () => {
  const today = new Date()
  const date = today.toDateString()
  return date
}

export { getDate }
