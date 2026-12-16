'use client';

import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useLayoutEffect,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import styles from './style.module.scss';
import HeartArrow from '/public/assets/heart-arrow.svg';
import ACMLogo from '/public/assets/acm-logo.png';
import TitleTag from '@/components/TitleTag';

interface BoardMember {
  name: string;
  title: string;
  subteam: 'hackathon' | 'development';
  profile_image?: string;
}

const filterOptions = ['view all', 'hackathon', 'development'] as const;

type FilterOption = (typeof filterOptions)[number];

const titleTagFills: Record<string, string> = {
  'Frontend Developer': '#925CC5',
  'Backened Developer': '#F51C90',
  'Backend Developer': '#F51C90',
  'UI/UX Designer': '#F5CA1C',
  'Hackathon Team Member': '#0C78C2',
};

const getMemberKey = (member: BoardMember) =>
  `${member.subteam}-${member.name}-${member.profile_image ?? ''}`;

const MeetTeam = () => {
  const [board, setBoard] = useState<BoardMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('view all');
  const [isCompactCarousel, setIsCompactCarousel] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingCard, setExitingCard] = useState<{
    member: BoardMember;
    bounds: { left: number; top: number; width: number };
  } | null>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const previousCardPositions = useRef<Map<string, DOMRect> | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1350px)');
    const updateCarouselSize = () => setIsCompactCarousel(mediaQuery.matches);

    updateCarouselSize();
    mediaQuery.addEventListener('change', updateCarouselSize);

    return () => mediaQuery.removeEventListener('change', updateCarouselSize);
  }, []);

  useEffect(() => {
    async function fetchBoard() {
      try {
        const response = await fetch(
          'http://localhost:5000/api/board?team=hackathon&team=development',
          { next: { revalidate: 3600 } }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch board data');
        }

        const data = await response.json();
        setBoard(data.board);
      } catch (e) {
        console.error(e);
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBoard();
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    previousCardPositions.current = null;
    setExitingCard(null);
    if (exitTimer.current) {
      clearTimeout(exitTimer.current);
      exitTimer.current = null;
    }
  }, [selectedFilter]);

  useEffect(
    () => () => {
      if (exitTimer.current) {
        clearTimeout(exitTimer.current);
      }
    },
    []
  );

  useEffect(() => {
    const interval = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(interval);
  }, [board, selectedFilter, activeIndex]);

  const filteredBoard = useMemo(() => {
    if (selectedFilter === 'view all') {
      return board.sort((memberA, memberB) => {
        if (memberA.subteam === 'hackathon') {
          if (memberB.subteam === 'hackathon') {
            return 0;
          }

          return -1;
        }

        return 1;
      });
    }

    return board.filter(member => member.subteam === selectedFilter);
  }, [board, selectedFilter]);

  const visibleCardCount = Math.min(filteredBoard.length, isCompactCarousel ? 3 : 5);
  const activeCardIndex = Math.floor(visibleCardCount / 2);

  const visibleBoard = useMemo(() => {
    if (!filteredBoard.length) {
      return [];
    }

    const startIndex =
      (activeIndex - activeCardIndex + filteredBoard.length) % filteredBoard.length;

    return Array.from(
      { length: visibleCardCount },
      (_, index) => filteredBoard[(startIndex + index) % filteredBoard.length]
    );
  }, [filteredBoard, activeIndex, activeCardIndex, visibleCardCount]);

  useLayoutEffect(() => {
    const cards = cardRefs.current;
    const previousPositions = previousCardPositions.current;
    previousCardPositions.current = null;
    const activeMemberKey = visibleBoard[activeCardIndex]
      ? getMemberKey(visibleBoard[activeCardIndex])
      : null;

    if (!previousPositions || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    cards.forEach((card, key) => {
      card.style.zIndex = key === activeMemberKey ? '2' : previousPositions.has(key) ? '1' : '0';

      const previousPosition = previousPositions.get(key);
      if (!previousPosition) {
        card
          .querySelector<HTMLElement>(`.${styles.name}`)
          ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease' });
        return;
      }

      const currentPosition = card.getBoundingClientRect();
      const deltaX = previousPosition.left - currentPosition.left;
      const deltaY = previousPosition.top - currentPosition.top;

      if (deltaX || deltaY) {
        card.animate(
          [{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: 'translate(0, 0)' }],
          { duration: 450, easing: 'ease' }
        );
      }
    });

    const zIndexReset = window.setTimeout(() => {
      cards.forEach(card => {
        card.style.zIndex = '';
      });
    }, 450);

    return () => {
      window.clearTimeout(zIndexReset);
      cards.forEach(card => {
        card.style.zIndex = '';
      });
    };
  }, [activeIndex, activeCardIndex, visibleBoard]);

  const captureCardPositions = (outgoingMember: BoardMember) => {
    previousCardPositions.current = new Map(
      Array.from(cardRefs.current, ([key, card]) => [key, card.getBoundingClientRect()])
    );

    if (
      filteredBoard.length <= visibleBoard.length ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const outgoingCard = cardRefs.current.get(getMemberKey(outgoingMember));
    if (!outgoingCard) {
      return;
    }

    const bounds = outgoingCard.getBoundingClientRect();
    setExitingCard({
      member: outgoingMember,
      bounds: {
        left: bounds.left + window.scrollX,
        top: bounds.top + window.scrollY,
        width: bounds.width,
      },
    });

    if (exitTimer.current) {
      clearTimeout(exitTimer.current);
    }
    exitTimer.current = setTimeout(() => {
      setExitingCard(null);
      exitTimer.current = null;
    }, 450);
  };

  const handlePrev = () => {
    if (filteredBoard.length < 2) {
      return;
    }

    captureCardPositions(visibleBoard[visibleBoard.length - 1]);
    setActiveIndex(prev => (prev - 1 + filteredBoard.length) % filteredBoard.length);
  };

  const handleNext = () => {
    if (filteredBoard.length < 2) {
      return;
    }

    captureCardPositions(visibleBoard[0]);
    setActiveIndex(prev => (prev + 1) % filteredBoard.length);
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (
      event.touches.length !== 1 ||
      (event.target instanceof Element && event.target.closest('button'))
    ) {
      touchStart.current = null;
      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;

    if (!start) {
      return;
    }

    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loading} id="team" role="status">
        <span className={styles.spinner} aria-hidden="true" />
        <span>Loading team members...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.loadError} id="team" role="alert">
        Unable to load team members.
      </div>
    );
  }

  return (
    <section className={styles.container} id="team">
      <h2 className={styles.header}>Meet the Team</h2>

      <div className={styles.filters} role="tablist" aria-label="Team filters">
        {filterOptions.map(option => (
          <button
            key={option}
            type="button"
            className={`${styles.filter} ${selectedFilter === option ? styles.filterActive : ''}`}
            onClick={() => setSelectedFilter(option)}
            aria-pressed={selectedFilter === option}
          >
            {option}
          </button>
        ))}
      </div>

      <div className={styles.carouselContainer}>
        <div className={styles.sideNote}>
          <span className={styles.note}>come meet our friends!</span>
          <HeartArrow />
        </div>

        <div
          className={styles.carousel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
        >
          <button
            type="button"
            className={styles.navButton}
            onClick={handlePrev}
            aria-label="Previous team member"
          >
            ‹
          </button>

          <div className={styles.cards}>
            {exitingCard &&
              createPortal(
                <div
                  className={styles.memberCard}
                  style={{
                    position: 'absolute',
                    left: exitingCard.bounds.left,
                    top: exitingCard.bounds.top,
                    width: exitingCard.bounds.width,
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                  aria-hidden="true"
                >
                  <div className={styles.titleTag}>
                    <span>{exitingCard.member.title}</span>
                    <TitleTag
                      fill={titleTagFills[exitingCard.member.title]}
                      className={styles.tag}
                    />
                  </div>
                  <div className={styles.imageFrame}>
                    <Image
                      src={exitingCard.member.profile_image || ACMLogo.src}
                      alt=""
                      className={`${styles.image} ${
                        exitingCard.member.profile_image ? '' : styles.defaultImage
                      }`}
                      fill
                      sizes="(max-width: 640px) 180px, (max-width: 900px) 230px, 306px"
                      unoptimized
                    />
                    <div className={styles.imageOverlay} />
                  </div>
                  <span className={`${styles.name} ${styles.nameExiting}`}>
                    {exitingCard.member.name}
                  </span>
                </div>,
                document.body
              )}
            {visibleBoard.map((member, index) => {
              const isActive = index === activeCardIndex;

              return (
                <div
                  key={getMemberKey(member)}
                  ref={node => {
                    if (node) {
                      cardRefs.current.set(getMemberKey(member), node);
                    } else {
                      cardRefs.current.delete(getMemberKey(member));
                    }
                  }}
                  className={`${styles.memberCard} ${isActive ? styles.memberCardActive : ''}`}
                >
                  <div className={styles.titleTag} aria-hidden={!isActive}>
                    <span className={styles.title}>{member.title}</span>
                    <TitleTag fill={titleTagFills[member.title]} className={styles.tag} />
                  </div>

                  <div className={styles.imageFrame}>
                    <Image
                      src={member.profile_image || ACMLogo.src}
                      alt={member.name}
                      className={`${styles.image} ${
                        member.profile_image ? '' : styles.defaultImage
                      }`}
                      fill
                      sizes="(max-width: 640px) 180px, (max-width: 900px) 230px, 306px"
                      unoptimized
                    />
                    <div className={styles.imageOverlay} />
                  </div>

                  <span className={styles.name}>{member.name}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className={styles.navButton}
            onClick={handleNext}
            aria-label="Next team member"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
};

export default MeetTeam;
