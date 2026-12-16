'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from './style.module.scss';
import Machine from '/public/assets/vending-machine.svg';
import BlueBox from '/public/assets/blue-box.svg';
import BlueBoxSelected from '/public/assets/blue-box-selected.svg';
import GreenBox from '/public/assets/green-box.svg';
import GreenBoxSelected from '/public/assets/green-box-selected.svg';
import PinkBox from '/public/assets/pink-box.svg';
import PinkBoxSelected from '/public/assets/pink-box-selected.svg';

const boxes = [
  {
    name: 'projects',
    image: BlueBox,
    selectedImage: BlueBoxSelected,
    stat: '160+',
    statUnit: 'projects',
  },
  {
    name: 'attendees',
    image: GreenBox,
    selectedImage: GreenBoxSelected,
    stat: '600+',
    statUnit: 'total attendees',
  },
  {
    name: 'prizes',
    image: PinkBox,
    selectedImage: PinkBoxSelected,
    stat: '5,000+',
    statUnit: 'in prizes',
  },
] as const;

type Photo = {
  id: string;
  src: string;
};

type PhotoGroup = {
  id: string;
  photos: Photo[];
};

const photos: Photo[] = [
  { id: 'hackathon1', src: '/assets/hackathon1.png' },
  { id: 'hackathon2', src: '/assets/hackathon2.png' },
  { id: 'hackathon3', src: '/assets/hackathon3.png' },
  { id: 'hackathon4', src: '/assets/hackathon4.png' },
];

const initialPhotoGroups: PhotoGroup[] = photos.slice(0, 3).map((photo, index) => ({
  id: `group-${photo.id}`,
  photos: [...photos.slice(index), ...photos.slice(0, index)],
}));

const VendingMachine = () => {
  const [hoveredBox, setHoveredBox] = useState<number | null>(null);
  const [infoBox, setInfoBox] = useState(0);
  const [photoGroups, setPhotoGroups] = useState(initialPhotoGroups);
  const [dispensingGroupIds, setDispensingGroupIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => {
        const availableGroups = photoGroups.filter(group => !dispensingGroupIds.has(group.id));
        const nextGroup = availableGroups[Math.floor(Math.random() * availableGroups.length)];

        if (nextGroup) {
          setDispensingGroupIds(current => new Set(current).add(nextGroup.id));
        }
      },
      3000 + Math.random() * 3000
    );

    return () => window.clearTimeout(timeoutId);
  }, [dispensingGroupIds, photoGroups]);

  return (
    <section className={styles.container}>
      <div className={styles.vendingMachine}>
        <h2 className={styles.header}>Hack Mart</h2>
        <Machine className={styles.machineAsset} aria-hidden="true" />
        <div className={styles.blindBoxContainer}>
          <h3 className={styles.blindBoxHeader}>Our Impact</h3>
          <div className={styles.blindBoxes}>
            {boxes.map(({ name, image, selectedImage }, index) => {
              const isHovered = hoveredBox === index;
              const Box = isHovered ? selectedImage : image;

              return (
                <button
                  key={name}
                  type="button"
                  className={styles.blindBox}
                  onPointerEnter={() => {
                    setHoveredBox(index);
                    setInfoBox(index);
                  }}
                  onPointerLeave={() => setHoveredBox(null)}
                  onFocus={() => {
                    setHoveredBox(index);
                    setInfoBox(index);
                  }}
                  onBlur={() => setHoveredBox(null)}
                  onClick={() => setInfoBox(index)}
                  data-active={isHovered}
                  data-box={name}
                >
                  <Box aria-hidden="true" />
                  <span className={styles.boxName}>{name}</span>
                  <span className={styles.boxLabel}>Blind Box</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className={styles.statsContainer}>
          <p>Over the years we&apos;ve had...</p>
          <p className={styles.stat} data-box={boxes[infoBox].name}>
            {boxes[infoBox].stat}
          </p>
          <p className={styles.statUnit}>{boxes[infoBox].statUnit}</p>
        </div>
        <div className={styles.photoRack} role="group" aria-label="Hackathon photos">
          {photoGroups.map(group => {
            const photo = group.photos[0];
            const isDispensing = dispensingGroupIds.has(group.id);

            if (!photo) {
              return null;
            }

            return (
              <div key={group.id} className={styles.photoGroup}>
                {group.photos.slice(1, 4).map((layerPhoto, index) => (
                  <span
                    key={layerPhoto.id}
                    className={`${styles.photoFrame} ${styles.photoLayer}`}
                    data-layer={index + 1}
                    data-advancing={isDispensing}
                    aria-hidden="true"
                  >
                    <Image src={layerPhoto.src} alt="" fill />
                  </span>
                ))}
                <button
                  type="button"
                  className={styles.photo}
                  data-dispensing={isDispensing}
                  aria-label={`Dispense ${photo.id.replace('hackathon', 'hackathon photo ')}`}
                  onClick={() => {
                    if (isDispensing) {
                      return;
                    }

                    setDispensingGroupIds(current => new Set(current).add(group.id));
                  }}
                  onAnimationEnd={event => {
                    if (event.target !== event.currentTarget || !isDispensing) {
                      return;
                    }

                    setPhotoGroups(current =>
                      current.map(item => {
                        if (item.id !== group.id) {
                          return item;
                        }

                        const dispensedPhoto = item.photos[0];
                        return dispensedPhoto
                          ? { ...item, photos: [...item.photos.slice(1), dispensedPhoto] }
                          : item;
                      })
                    );
                    setDispensingGroupIds(current => {
                      const next = new Set(current);
                      next.delete(group.id);
                      return next;
                    });
                  }}
                >
                  <span className={styles.photoFrame}>
                    <Image
                      src={photo.src}
                      alt={`Hackathon photo ${photo.id.replace('hackathon', '')}`}
                      fill
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
        <h3 className={styles.teaserText}>Stay tuned for the tracks!</h3>
      </div>
    </section>
  );
};

export default VendingMachine;
