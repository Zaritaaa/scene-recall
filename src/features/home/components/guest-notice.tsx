import { ShieldAlert } from 'lucide-react'

export function GuestNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-honey/35 bg-honey-soft/80 px-4 py-3"
    >
      <ShieldAlert
        className="mt-0.5 size-[18px] shrink-0 text-honey-foreground"
        aria-hidden="true"
      />
      <p className="text-small text-foreground/85">
        <span className="font-medium text-honey-foreground">当前为游客模式</span>
        ，学习记录保存在本地浏览器中。清除浏览器数据或更换设备可能导致学习记录丢失。
      </p>
    </div>
  )
}
