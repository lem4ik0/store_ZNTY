import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, ImageOff, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogPopup } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

type ListingGalleryProps = {
  images: string[]
  title: string
}

export function ListingGallery({ images, title }: ListingGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    setActiveIndex(0)
    setLightboxOpen(false)
  }, [images])

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <ImageOff className="size-10 stroke-[1.5]" aria-hidden="true" />
      </div>
    )
  }

  const currentSrc = images[activeIndex] ?? images[0]
  const hasMultiple = images.length > 1

  function goPrev() {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  function goNext() {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-size photo"
          className="block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={currentSrc}
            alt={`${title} — photo ${activeIndex + 1}`}
            className="size-full object-cover"
          />
        </button>

        {hasMultiple ? (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-background/90 hover:bg-background md:opacity-0 md:transition-opacity md:group-hover:opacity-100"
            >
              <ChevronLeft className="size-4" />
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-background/90 hover:bg-background md:opacity-0 md:transition-opacity md:group-hover:opacity-100"
            >
              <ChevronRight className="size-4" />
            </Button>

            <span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground tabular-nums">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        ) : (
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-background/90 p-1.5 text-foreground opacity-0 transition-opacity group-hover:opacity-100">
            <Expand className="size-3.5" aria-hidden="true" />
          </span>
        )}
      </div>

      {hasMultiple ? (
        <div className="-m-1 flex gap-2.5 overflow-x-auto p-1">
          {images.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View photo ${index + 1}`}
              aria-current={index === activeIndex}
              className={cn(
                'relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg bg-muted transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                index === activeIndex
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                  : 'opacity-70 hover:opacity-100',
              )}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogPopup
          showCloseButton={false}
          className="w-auto max-w-[92vw] border-0 bg-transparent p-0 shadow-none sm:max-w-4xl"
        >
          <div className="relative flex items-center justify-center">
            <img
              src={currentSrc}
              alt={`${title} — photo ${activeIndex + 1}`}
              className="max-h-[85dvh] w-auto max-w-full rounded-xl object-contain"
            />

            <DialogClose
              render={
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label="Close photo"
                  className="absolute top-3 right-3 rounded-full bg-background/90 hover:bg-background"
                />
              }
            >
              <X className="size-4" />
            </DialogClose>

            {hasMultiple ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-background/90 hover:bg-background"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-background/90 hover:bg-background"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </>
            ) : null}
          </div>
        </DialogPopup>
      </Dialog>
    </div>
  )
}
