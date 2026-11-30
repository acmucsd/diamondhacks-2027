'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import styles from './style.module.scss';

interface CarouselProps {
  images: string[];
}

const SPEED = 28;

const Carousel: React.FC<CarouselProps> = ({ images }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const paused = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const loopWidth = () => (track.children[images.length] as HTMLElement).offsetLeft;

    const render = () => {
      const width = loopWidth();
      offset.current = ((offset.current % width) + width) % width;
      track.style.transform = `translateX(${-offset.current}px)`;
    };
    
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused.current) offset.current += SPEED * dt;
      render();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      offset.current += e.deltaX;
      render();
    };
    container.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener('wheel', onWheel);
    };
  }, [images.length]);
  return (
    <div
      className={styles.container}
      ref={containerRef}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      <div className={styles.carousel} ref={trackRef}>
        {[...images, ...images].map((image, index) => (
          <div className={styles.image} key={`${image}-${index}`}>
            <Image
              src={image}
              alt={`Hackathon Image ${(index % images.length) + 1}`}
              sizes="400px"
              fill
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Carousel;
