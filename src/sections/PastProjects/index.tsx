'use client';

import { CSSProperties, useCallback, useState } from 'react';
import Claw from '@/components/Claw';
import ProjectCard, { PAST_PROJECTS, PastProject } from '@/components/ProjectCard';
import ProjectModal from '@/components/ProjectModal';
import styles from './style.module.scss';

const SECONDS_PER_CARD = 6;                     // carousel speed: lower = faster

// determine how many copies we need to keep the carousel continuous
const CARD_PITCH_EM = 18.9 + 2.7;         // card width + gap. !!! we need to update this if the numbers in the stylesheets update !!!
const MAX_SCREEN_EM = 250;                // 32:9 ultrawide, just to be safe
const COPIES = Math.max(
  2,                                                                          //  either we need 2 copies
  Math.ceil(MAX_SCREEN_EM / (PAST_PROJECTS.length * CARD_PITCH_EM)) + 1       //  or however many to fill up the screen
);

const PastProjects: React.FC = () => {
  const [selected, setSelected] = useState<PastProject | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);
  // since we now decide # of copies dynamically, we have to change the track style
  // const duration = { '--duration': `${PAST_PROJECTS.length * SECONDS_PER_CARD}s` } as CSSProperties;
  const mvt = {
    '--duration': `${PAST_PROJECTS.length * SECONDS_PER_CARD}s`,
    '--shift': `${-100 / COPIES}%`,
  } as CSSProperties;

  return (
    <section className={styles.container} id="projects">
      <div className={styles.topRail} />
      <div className={styles.header}>
        <Claw className={styles.claw} />
        <h2 className={styles.heading}>Past Projects</h2>
      </div>
      <div className={styles.viewport}>
        {/* make COPIES copies of each project cards */}

        {/* ---------- TRACK ---------- */}

        <div className={styles.track} style={mvt}>

          {/* the real cards */}
          {PAST_PROJECTS.map(project => (
            <div className={styles.item} key={project.id}>
              <ProjectCard project={project} onSelect={setSelected} />
            </div>
          ))}

          {/* COPIES - 1 copies for the loop. only for desktop screens; mobile screens don't get a copy */}
          {Array.from({ length: COPIES - 1 }, (_, n) =>
            PAST_PROJECTS.map(project => (
              <div
                className={`${styles.item} ${styles.copy}`}
                key={`${project.id}-copy-${n}`}
                aria-hidden
              >
                <ProjectCard project={project} onSelect={setSelected} decorative />
              </div>
            ))
          )}
        </div>
      </div>



      {/* converyor belt */}
      <div className={styles.belt} aria-hidden>
        <div className={styles.beltSurface} />
        <div className={styles.bottomRail} />
        <div className={styles.endCap}>
          <span className={styles.screw} />
        </div>
      </div>
      <ProjectModal project={selected} onClose={closeModal} />
    </section>
  );
};

export default PastProjects;
