import Image from 'next/image';
import styles from './style.module.scss';
import projects from './projects.json';

export interface PastProject {
  id: string;
  name: string;
  track: string;
  members: string[];
  devpost: string;
  images: string[];               // naturally chooses from /public; we can change this
  placement?: string;             // for 1st place title; keep omitted for no badge
}

// list of projects is in projects.json in the same dir
//
// !!! to prevent any card loading issues, there should be at least 6 cards !!!
// the way i implemented the carousel, there's only 2 copies at a time, so less
// than 6 cards could leave an empty space (at least on my screen). wider
// screens may require more. this might have a possible fix.
//
export const PAST_PROJECTS: PastProject[] = projects;

// for ts to catch when someone passes wrong data (shouldn't be an issue)
interface ProjectCardProps {
  project: PastProject;                               // req
  onSelect?: (project: PastProject) => void;          // opt
  decorative?: boolean;                               // opt
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect, decorative = false }) => {
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onSelect?.(project)}
      tabIndex={decorative ? -1 : undefined}
      aria-haspopup="dialog"
    >
      {project.placement && <span className={styles.badge}>{project.placement}</span>}
      <span className={styles.imageWrapper}>
        <Image
          src={project.images[0]}
          alt={decorative ? '' : project.name}
          fill
          sizes="(max-width: 750px) 142px, 19vw"
          // attempting to fix blank photos appearing on prematurely loaded cards 
          loading="eager"
          className={styles.image}
        />
      </span>
      <span className={styles.info}>
        <span className={styles.title}>{project.name}</span>
        <span className={styles.trackName}>{project.track}</span>
        <span className={styles.members}>{project.members.join(', ')}</span>
      </span>
    </button>
  );
};

export default ProjectCard;
