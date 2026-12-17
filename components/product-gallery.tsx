"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = { name: string; tone: string; images: string[] };

export function ProductGallery({ name, tone, images }: Props) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const image = images[active];
  const imageAvailable = Boolean(image && !failedImages.has(image));

  useEffect(() => {
    if (!zoomed) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setZoomed(false);
      }
      if (event.key === "ArrowRight") setActive(index => (index + 1) % images.length);
      if (event.key === "ArrowLeft") setActive(index => (index - 1 + images.length) % images.length);
      if (event.key === "Tab") {
        const buttons = lightboxRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [images.length, zoomed]);

  function imageError(src: string) {
    setFailedImages(current => new Set(current).add(src));
  }

  return <div className="product-gallery">
    <div className="product-gallery-main">
      {imageAvailable ? <button type="button" className="product-gallery-zoom" onClick={() => setZoomed(true)} aria-label={`View larger image of ${name}`}>
        <Image key={image} src={image} alt={name} fill sizes="(max-width: 760px) 100vw, 55vw" preload={active === 0}
          onError={() => imageError(image)}/>
        <span aria-hidden="true">⌕</span>
      </button> : <div className="product-gallery-fallback" role="img" aria-label={`${name} product image unavailable`}>
        <span style={{ background: tone }}/>
        <p>Product photo coming soon</p>
      </div>}
    </div>
    {images.length > 1 && <div className="product-gallery-thumbnails" aria-label="Product images">
      {images.map((src, index) => <button key={`${src}-${index}`} type="button"
        className={index === active ? "is-active" : ""}
        aria-label={`Show product image ${index + 1}`} aria-pressed={index === active}
        onClick={() => setActive(index)}>
        {failedImages.has(src) ? <span className="product-gallery-thumbnail-fallback" style={{ background: tone }}/> :
          <Image src={src} alt="" width={100} height={100} sizes="80px" onError={() => imageError(src)}/>}
      </button>)}
    </div>}
    {zoomed && imageAvailable && <div ref={lightboxRef} className="product-gallery-lightbox" role="dialog" aria-modal="true" aria-label={`${name} image viewer`} onClick={() => setZoomed(false)}>
      <button ref={closeButtonRef} type="button" className="product-gallery-close" aria-label="Close image viewer" onClick={() => setZoomed(false)}>×</button>
      {images.length > 1 && <>
        <button type="button" className="product-gallery-nav product-gallery-prev" aria-label="Previous image"
          onClick={event => { event.stopPropagation(); setActive(index => (index - 1 + images.length) % images.length); }}>‹</button>
        <button type="button" className="product-gallery-nav product-gallery-next" aria-label="Next image"
          onClick={event => { event.stopPropagation(); setActive(index => (index + 1) % images.length); }}>›</button>
      </>}
      <div className="product-gallery-lightbox-image" onClick={event => event.stopPropagation()}>
        <Image key={image} src={image} alt={name} fill sizes="100vw" onError={() => imageError(image)}/>
      </div>
      {images.length > 1 && <p className="product-gallery-counter">{active + 1} / {images.length}</p>}
    </div>}
  </div>;
}
