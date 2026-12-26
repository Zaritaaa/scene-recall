const reviewTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatReviewTime(iso: string | null | undefined): string {
  if (!iso) return '待安排'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '待安排'
  return reviewTimeFormatter.format(date)
}
