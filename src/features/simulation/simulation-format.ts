const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatSimulationDateTime(iso: string | null | undefined): string {
  if (!iso) return '刚刚完成'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '刚刚完成'
  return dateTimeFormatter.format(date)
}
