'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styles from './style.module.scss';
import { QUESTIONS } from './questions';

const ROTATIONS = [6.74, -1.81, -4.7, -5.11, 3.74];
const MOBILE_BREAKPOINT = 425;

const Room3: React.FC = () => {
  const [centeredIndex, setCenteredIndex] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const isMobile = () => window.innerWidth <= MOBILE_BREAKPOINT;
    if (!isMobile()) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const index = cardRefs.current.indexOf(entry.target as HTMLDivElement);
          if (entry.isIntersecting) {
            setCenteredIndex(index);
          } else if (centeredIndex === index) {
            setCenteredIndex(null);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    cardRefs.current.forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [centeredIndex]);

  return (
    <section className={styles.container} id="faq">
      <h2 className={styles.title}>Frequently Asked Questions</h2>
      <div className={styles.cardGrid}>
        {QUESTIONS.map((q, i) => (
          <div
            key={q.question}
            ref={el => { cardRefs.current[i] = el; }}
            className={`${styles.cardWrapper} ${centeredIndex === i ? styles.mobileFlipped : ''}`}
            style={{ '--rotation': `${ROTATIONS[i]}deg` } as React.CSSProperties}
          >
            <div className={styles.card}>
              <div className={styles.cardFront}>
                <Image
                  src={`/assets/faq-card-${i + 1}.svg`}
                  alt={q.question}
                  fill
                  draggable={false}
                />
              </div>
              <div className={styles.cardBack}>
                <Image
                  src={`/assets/faq-card-back-${i + 1}.svg`}
                  alt="Card back"
                  fill
                  draggable={false}
                />
                <div className={styles.cardAnswer}>
                  <h3 className={styles.cardAnswerTitle}>{q.question}</h3>
                  <p>{q.answer}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Room3;
