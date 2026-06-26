// Date formatting utilities for GMT+8 timezone
// Format: MM/DD/YY - 12HR

const GMT8_OFFSET = 8 * 60 // GMT+8 in minutes

function toGMT8(date: Date): Date {
  const utc = date.getTime() + (date.getTimezoneOffset() * 60000)
  return new Date(utc + (GMT8_OFFSET * 60000))
}

export function formatDate(dateString: string | Date): string {
  if (!dateString) return ''
  
  const date = toGMT8(new Date(dateString))
  
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const year = String(date.getFullYear()).slice(-2)
  
  return `${month}/${day}/${year}`
}

export function formatDateTime(dateString: string | Date): string {
  if (!dateString) return ''
  
  const date = toGMT8(new Date(dateString))
  
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const year = String(date.getFullYear()).slice(-2)
  
  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12
  hours = hours ? hours : 12 // 0 should be 12
  
  return `${month}/${day}/${year} - ${hours}:${minutes} ${ampm}`
}

export function formatDateOnly(dateString: string | Date): string {
  return formatDate(dateString)
}
