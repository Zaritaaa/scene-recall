import { BookmarkMinus, Clock } from 'lucide-react'
import { RelatedSceneLinks } from '@/features/vocabulary/components/related-scene-links'
import { WordStatusBadge } from '@/features/vocabulary/components/word-status-badge'
import { formatReviewTime } from '@/features/review/review-format'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MyWordItem } from '@/types/vocabulary'

function getReviewHint(item: MyWordItem): string {
  const nextReviewTime = new Date(item.progress.nextReviewAt)
  if (Number.isNaN(nextReviewTime.getTime())) return '复习时间待安排'
  const formatted = formatReviewTime(item.progress.nextReviewAt)
  if (item.displayStatus === 'due') return `已到复习时间（${formatted}）`
  return `下次复习：${formatted}`
}

interface MyWordCardProps {
  item: MyWordItem
  isRemoving: boolean
  removeDisabled: boolean
  onUnfavorite: (wordId: string, wordText: string) => void
}

export function MyWordCard({ item, isRemoving, removeDisabled, onUnfavorite }: MyWordCardProps) {
  const { word, displayStatus, relatedScenes } = item

  return (
    <Card className="h-full gap-0 py-0">
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-[1.375rem] leading-7 font-semibold tracking-tight break-words text-foreground">
              {word.text}
            </h2>
            <p className="text-small text-muted-foreground">{word.phonetic}</p>
          </div>
          <WordStatusBadge status={displayStatus} />
        </div>

        <div className="flex flex-col gap-1.5">
          {word.meanings.map((meaning, index) => (
            <div key={`${meaning.partOfSpeech}-${index}`} className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 rounded bg-primary-soft px-1.5 py-0.5 text-caption font-medium text-primary-hover">
                {meaning.partOfSpeech}
              </span>
              <span className="text-body text-foreground">{meaning.definition}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-caption font-normal text-muted-foreground">常用搭配</span>
          <div className="flex flex-wrap gap-1.5">
            {word.collocations.map((collocation) => (
              <span
                key={collocation}
                className="rounded-full bg-muted px-2.5 py-0.5 text-caption font-normal text-foreground"
              >
                {collocation}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-caption font-normal text-muted-foreground">关联场景</span>
          <RelatedSceneLinks scenes={relatedScenes} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-caption font-normal text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            {getReviewHint(item)}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-caption font-normal text-muted-foreground">
            连续答对 {item.progress.consecutiveCorrect} 次
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onUnfavorite(word.id, word.text)}
          loading={isRemoving}
          disabled={removeDisabled && !isRemoving}
          className="text-muted-foreground hover:text-destructive"
        >
          {!isRemoving && <BookmarkMinus />}
          取消收藏
        </Button>
      </div>
    </Card>
  )
}
