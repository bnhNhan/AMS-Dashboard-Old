// Lấy ngày hiện tại dạng YYYY-MM-DD để so sánh chính xác
const getDate = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}` // 2025-01-05
}

export { getDate }
