'use client';

import { CSSProperties, useCallback, useState } from 'react';
import Claw from '@/components/Claw';
import ProjectCard, { PAST_PROJECTS, PastProject } from '@/components/ProjectCard';
import ProjectModal from '@/components/ProjectModal';
import styles from './style.module.scss';

const SECONDS_PER_CARD = 6;                     // carousel speed: lower = faster

const PastProjects: React.FC = () => {
  const [selected, setSelected] = useState<PastProject | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);
  const duration = { '--duration': `${PAST_PROJECTS.length * SECONDS_PER_CARD}s` } as CSSProperties;

  return (
    <section className={styles.container} id="projects">
      <div className={styles.topRail} />
      <div className={styles.header}>
        <Claw className={styles.claw} />
        <h2 className={styles.heading}>Past Projects</h2>
      </div>
      <div className={styles.viewport}>
        {/* render the list twice, making 2 copies of each project cards */}
        <div className={styles.track} style={duration}>
          {PAST_PROJECTS.map(project => (
            <div className={styles.item} key={project.id}>
              <ProjectCard project={project} onSelect={setSelected} />
            </div>
          ))}
          {/* only for desktop screens; mobile screens don't get a copy */}
          {PAST_PROJECTS.map(project => (
            <div className={`${styles.item} ${styles.copy}`} key={`${project.id}-copy`} aria-hidden>
              <ProjectCard project={project} onSelect={setSelected} decorative />
            </div>
          ))}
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
