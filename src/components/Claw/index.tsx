'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import styles from './style.module.scss';

interface ClawProps {
  className?: string;
}

// swayyyy
const FOLLOW = 0.1;               // hopw quickly it slides
const SWAY_PER_PX = 0.6;          // degree per pixel per horizontal spd
const MAX_SWAY = 14;              // degree of sway
const SWING_STIFFNESS = 0.08;     // how much the tilt pulls toward the target
const SWING_DAMPING = 0.85;       // lower = more damping, higher = less damping

const Claw: React.FC<ClawProps> = ({ className = '' }) => {
  const clawRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const claw = clawRef.current;
    const section = claw?.closest('section');
    const track = claw?.parentElement; // the claw moves within parent's width
    if (!claw || !section || !track) return;

    const canFollow = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    ).matches;
    if (!canFollow) return;

    let x: number | null = null;
    let targetX = 0;
    let angle = 0;
    let angularVelocity = 0;
    let frame: number | null = null;
    let lastTime = 0;

    const step = (time: number) => {
      // scale by elapsed time so the motion feels the same at diff refresh rates
      const dt = lastTime ? Math.min((time - lastTime) / (1000 / 60), 3) : 1;
      lastTime = time;

      // slide
      const prevX = x!;
      x = x! + (targetX - x!) * (1 - Math.pow(1 - FOLLOW, dt));
      const velocity = (x - prevX) / dt;

      const targetAngle = Math.max(-MAX_SWAY, Math.min(MAX_SWAY, velocity * SWAY_PER_PX));
      angularVelocity += (targetAngle - angle) * SWING_STIFFNESS * dt;
      angularVelocity *= Math.pow(SWING_DAMPING, dt);
      angle += angularVelocity * dt;

      claw.style.transform = `translateX(${x}px) rotate(${angle}deg)`;

      const settled =
        Math.abs(targetX - x) < 0.1 && Math.abs(angle) < 0.05 && Math.abs(angularVelocity) < 0.01;
      if (settled) {
        claw.style.transform = `translateX(${targetX}px) rotate(0deg)`;
        frame = null;
        lastTime = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = track.getBoundingClientRect();
      const clawWidth = claw.offsetWidth;
      if (x === null) {
        x = claw.getBoundingClientRect().left - rect.left;
      }
      // center the claw under cursor, kept within rail
      targetX = Math.min(
        Math.max(e.clientX - rect.left - clawWidth / 2, 0),
        rect.width - clawWidth
      );
      if (frame === null) frame = requestAnimationFrame(step);
    };

    section.addEventListener('pointermove', onPointerMove);
    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={clawRef} className={`${styles.claw} ${className}`} aria-hidden>
      <Image src="/assets/claw.svg" alt="" width={195} height={211} className={styles.image} />
    </div>
  );
};

export default Claw;
