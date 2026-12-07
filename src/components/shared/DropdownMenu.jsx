import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MoreHorizontal } from 'lucide-react'
import { cn } from '../../utils/cn'

export function DropdownMenu({ items, label = 'Actions', align = 'end', triggerClassName, iconSize = 16 }) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const position = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const width = 190
    const left = align === 'end' ? rect.right - width : rect.left
    const top = rect.bottom + 6
    const maxTop = window.innerHeight - 12
    setCoords({
      top: Math.min(top, maxTop),
      left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
      width,
    })
  }

  useEffect(() => {
    if (!open) return
    position()
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    const t = setTimeout(() => menuRef.current?.querySelector('[role="menuitem"]')?.focus(), 10)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
      clearTimeout(t)
    }
  }, [open])

  const run = (item) => {
    setOpen(false)
    item.onClick?.()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className={cn('icon-btn h-8 w-8', triggerClassName)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreHorizontal size={iconSize} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={label}
            className="fixed z-[85] overflow-hidden rounded-lg border border-ink-border bg-ink-card p-1 shadow-pop animate-scale-in"
            style={{ top: coords.top, left: coords.left, width: coords.width }}
          >
            {items.map((item) =>
              item.separator ? (
                <div key={item.key || Math.random()} className="my-1 h-px bg-ink-border" role="separator" />
              ) : (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={(e) => {
                    e.stopPropagation()
                    run(item)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors hover:bg-ink-elevated',
                    item.tone === 'danger' ? 'text-critical' : 'text-content-secondary hover:text-content-primary'
                  )}
                >
                  {item.icon && <item.icon size={14} />}
                  {item.label}
                </button>
              )
            )}
          </div>,
          document.body
        )}
    </>
  )
}
