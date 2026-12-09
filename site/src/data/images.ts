import type { ImageMetadata } from 'astro';
import ep001 from '../assets/img/ep001.jpg';
import ep002 from '../assets/img/ep002.jpg';
import ep003 from '../assets/img/ep003.jpg';
import ep004 from '../assets/img/ep004.jpg';
import ep005 from '../assets/img/ep005.jpg';
import ep006 from '../assets/img/ep006.jpg';

export const EPISODE_IMAGES: Record<string, ImageMetadata> = {
  'ep001.jpg': ep001,
  'ep002.jpg': ep002,
  'ep003.jpg': ep003,
  'ep004.jpg': ep004,
  'ep005.jpg': ep005,
  'ep006.jpg': ep006,
};
