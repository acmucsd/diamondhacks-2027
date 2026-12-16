'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { PastProject } from '../ProjectCard';
import styles from './style.module.scss';

interface ProjectModalProps {
  project: PastProject | null; // null = closed
  onClose: () => void;
}

// this is the detailed popup when you click on a past project card
const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';          // prevent page scrolling behind the modal
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // can use esc key, close button, or backdrop clicks alike
    const handleClose = () => {
      document.body.style.overflow = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClick={handleBackdropClick}
      aria-labelledby="project-modal-title"
    >
      {/* selected image resets when diff project opens */}
      {project && <ModalContent project={project} key={project.id} />}
    </dialog>
  );
};

const ModalContent: React.FC<{ project: PastProject }> = ({ project }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className={styles.panel}>
      {project.images.length > 1 && (
        <div className={styles.thumbnails}>
          {project.images.map((image, i) => (
            <button
              type="button"
              key={image + i}
              className={`${styles.thumbnail} ${i === activeIndex ? styles.active : ''}`}
              onClick={() => setActiveIndex(i)}
              aria-label={`Show image ${i + 1} of ${project.images.length}`}
              aria-pressed={i === activeIndex}
            >
              <Image src={image} alt="" fill sizes="8vw" className={styles.image} />
            </button>
          ))}
        </div>
      )}

      <div className={styles.mainImage}>
        {project.placement && <span className={styles.badge}>{project.placement}</span>}
        <div className={styles.mainImageInner}>
          <Image
            src={project.images[activeIndex]}
            alt={project.name}
            fill
            sizes="(max-width: 870px) 90vw, 35vw"
            className={styles.image}
          />
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.titleRow}>
          <h3 id="project-modal-title" className={styles.title}>
            {project.name}
          </h3>
          {/* method="dialog" closes dialog natively */}
          <form method="dialog">
            <button type="submit" className={styles.close} aria-label="Close">
              <CloseIcon />
            </button>
          </form>
        </div>
        <p className={styles.members}>{project.members.join(', ')}</p>
        <p className={styles.track}>{project.track}</p>
                                                                    {/* 
                                                                        below is the devpost link
                                                                        mentioned in the figma,
                                                                        we can change this to whatever
                                                                        later.
                                                                    */}
        <Link
          href={project.devpost}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.devpost}
        >
          View on Devpost →
        </Link>
      </div>
    </div>
  );
};

export default ProjectModal;
