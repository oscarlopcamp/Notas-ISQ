// Video de cada sección del libro. Tiene su página dentro de la sección, donde se
// muestra completo; en cada lección empieza en la parte que le corresponde.

import { h } from '../utils/dom.js';
import { publishedVideos } from '../../content/videos.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Video completo de una sección. */
export const fullVideo = (video) => player(video, 0, `Duración: ${video.duration}.`);

/** Video de la unidad a partir de la parte que explica esta lección, o null. */
export function lessonVideo(lessonId) {
  for (const video of publishedVideos) {
    const part = video.parts.find((p) => p.lesson === lessonId);
    if (part) return player(video, part.time, `Video de la sección «${video.unit}». Esta lección empieza en ${clock(part.time)}.`);
  }
  return null;
}

function player(video, start, caption) {
  return h('figure', { class: 'section-video' },
    h('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${video.youtube}?rel=0&cc_lang_pref=es${start ? `&start=${start}` : ''}`,
      title: `Video: ${video.unit}`, loading: 'lazy', allowfullscreen: true,
      allow: 'encrypted-media; picture-in-picture; fullscreen', referrerpolicy: 'strict-origin-when-cross-origin',
    }),
    h('figcaption', {}, caption));
}
