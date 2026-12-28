import { h } from '../utils/dom.js';
import { publishedVideos } from '../../content/videos.js';
import { moduleById } from '../../content/curriculum.js';
import { breadcrumbs, lessonRow, setTitle } from '../components/ui.js';
import { fullVideo } from '../components/video.js';

export function render(main, [id]) {
  const video = publishedVideos.find((v) => v.id === id);
  if (!video) {
    main.append(h('div', { class: 'page' }, h('h1', {}, 'Video no encontrado'), h('a', { href: '#/' }, 'Volver al inicio')));
    return;
  }
  const mod = moduleById(video.module);
  const unit = mod.units.find((u) => u.title === video.unit);
  setTitle(`Video: ${unit.title}`);
  main.append(h('div', { class: 'page' },
    breadcrumbs([['Inicio', '#/'], [`Módulo ${mod.number}`, `#/modulo/${mod.id}`], [unit.title]]),
    h('div', { class: 'eyebrow' }, 'Video de la sección'),
    h('h1', {}, unit.title),
    fullVideo(video),
    h('h2', {}, 'Lecciones de esta sección'),
    h('ul', { class: 'toc-list' }, unit.lessons.map((l) => lessonRow(l)))));
}
