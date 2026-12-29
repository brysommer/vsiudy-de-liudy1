"use client"

import Image from "next/image"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from "react"
import type { GalleryPhoto } from "@/config/gallery"

function pad(value: number) {
  return String(value).padStart(2, "0")
}

export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const paneRef = useRef<HTMLDivElement>(null)
  const pending = useRef(0)
  const pan = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [magnified, setMagnified] = useState(false)

  useLayoutEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    const track = trackRef.current
    if (!dialog || !track) return
    if (!dialog.open) dialog.showModal()
    const jump = () => {
      track.scrollLeft = pending.current * track.clientWidth
    }
    jump()
    const frame = requestAnimationFrame(jump)
    return () => cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    if (!open || magnified) return
    const track = trackRef.current
    if (!track) return
    const sync = () => {
      if (track.clientWidth === 0) return
      const next = Math.max(0, Math.min(photos.length - 1, Math.round(track.scrollLeft / track.clientWidth)))
      setIndex(next)
    }
    let wheel = 0
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (delta === 0) return
      event.preventDefault()
      wheel += delta
      if (Math.abs(wheel) < 40) return
      stepRef.current(wheel > 0 ? 1 : -1)
      wheel = 0
    }
    track.addEventListener("scroll", sync, { passive: true })
    track.addEventListener("scrollend", sync)
    track.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      track.removeEventListener("scroll", sync)
      track.removeEventListener("scrollend", sync)
      track.removeEventListener("wheel", onWheel)
    }
  }, [open, magnified, photos.length])

  useEffect(() => {
    if (!magnified) return
    const pane = paneRef.current
    if (!pane) return
    const center = () => {
      pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) / 2
      pane.scrollTop = (pane.scrollHeight - pane.clientHeight) / 2
    }
    center()
    const frame = requestAnimationFrame(center)
    return () => cancelAnimationFrame(frame)
  }, [magnified, index])

  function openAt(next: number) {
    pending.current = next
    setIndex(next)
    setMagnified(false)
    setOpen(true)
  }

  function close() {
    dialogRef.current?.close()
  }

  function onCancel(event: SyntheticEvent<HTMLDialogElement>) {
    if (!magnified) return
    event.preventDefault()
    setMagnified(false)
  }

  const stepRef = useRef<(direction: number) => void>(() => {})
  stepRef.current = (direction: number) => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    const width = track.clientWidth
    const current = Math.round(track.scrollLeft / width)
    const next = Math.max(0, Math.min(photos.length - 1, current + direction))
    setIndex(next)
    track.scrollLeft = next * width
  }

  function step(direction: number) {
    stepRef.current(direction)
  }

  function onTrackClick(event: ReactMouseEvent<HTMLDivElement>) {
    const track = trackRef.current
    if (!track) return
    step(event.clientX < track.clientWidth / 2 ? -1 : 1)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault()
      if (magnified) setMagnified(false)
      else close()
      return
    }
    if (magnified) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      step(1)
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      step(-1)
    }
  }

  function onPanePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const pane = paneRef.current
    if (!pane) return
    pan.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: pane.scrollLeft,
      top: pane.scrollTop,
    }
    pane.setPointerCapture(event.pointerId)
  }

  function onPanePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const pane = paneRef.current
    const drag = pan.current
    if (!pane || !drag || drag.id !== event.pointerId) return
    pane.scrollLeft = drag.left + drag.x - event.clientX
    pane.scrollTop = drag.top + drag.y - event.clientY
  }

  function onPanePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (pan.current?.id === event.pointerId) pan.current = null
  }

  const photo = photos[index]?.src

  return (
    <section className="gallery reveal" aria-label="Галерея інтер’єрів">
      <div className="gallery-strip">
        {photos.map((item, itemIndex) => (
          <button
            key={item.src.src}
            type="button"
            className="gallery-shot"
            style={{ aspectRatio: `${item.src.width} / ${item.src.height}` }}
            aria-label={item.alt}
            onClick={() => openAt(itemIndex)}
          >
            <Image src={item.src} alt={item.alt} sizes="40vw" />
          </button>
        ))}
      </div>
      {open ? (
        <dialog
          ref={dialogRef}
          className="viewer"
          aria-label="Перегляд галереї"
          onClose={() => {
            setMagnified(false)
            setOpen(false)
          }}
          onCancel={onCancel}
          onKeyDown={onKeyDown}
        >
          <div className="viewer-tools">
            <button
              type="button"
              className="viewer-tool"
              aria-pressed={magnified}
              aria-label={magnified ? "Зменшити зображення" : "Збільшити зображення"}
              onClick={() => setMagnified((value) => !value)}
            >
              {magnified ? "−" : "+"}
            </button>
            <button type="button" className="viewer-tool" aria-label="Закрити" onClick={close}>
              ×
            </button>
          </div>
          <div
            ref={trackRef}
            className="viewer-track"
            onClick={onTrackClick}
          >
            {photos.map((item) => (
              <img
                key={item.src.src}
                src={item.src.src}
                alt={item.alt}
                width={item.src.width}
                height={item.src.height}
                draggable={false}
              />
            ))}
          </div>
          <p className="viewer-count">
            {pad(index + 1)} / {pad(photos.length)}
          </p>
          {magnified && photo ? (
            <div
              ref={paneRef}
              className="viewer-pane"
              onPointerDown={onPanePointerDown}
              onPointerMove={onPanePointerMove}
              onPointerUp={onPanePointerUp}
              onPointerCancel={onPanePointerUp}
            >
              <img
                src={photo.src}
                alt={photos[index]?.alt || ""}
                draggable={false}
                style={
                  photo.width >= photo.height
                    ? { width: "160vw", height: "auto" }
                    : { width: "auto", height: "160vh" }
                }
              />
            </div>
          ) : null}
        </dialog>
      ) : null}
    </section>
  )
}
