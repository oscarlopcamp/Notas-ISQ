import { h } from '../utils/dom.js';
import { tutorials } from '../../content/tutorials.js';
import { lessonById } from '../../content/curriculum.js';
import { breadcrumbs, setTitle } from '../components/ui.js';

export function render(main) {
  setTitle('Guía de programación');
  main.append(h('div', { class: 'page' },
    breadcrumbs([['Inicio', '#/'], ['Guía de programación']]),
    h('h1', {}, 'Guía de programación'),
    h('p', { class: 'lede' }, '¿Qué quieres programar? Elige una tarea y ve directamente a la lección que la explica, con su código.'),
    h('p', {}, 'El código en Python puro se edita y se ejecuta en el navegador. Los programas con Qiskit se ejecutan en tu equipo; la lección ', h('a', { href: '#/leccion/entorno-desarrollo' }, `${lessonById('entorno-desarrollo').number} ${lessonById('entorno-desarrollo').title}`), ' explica cómo prepararlo.'),
    h('h2', {}, 'Tareas'),
    h('ul', { class: 'toc-list' }, tutorials.map((t, i) => {
      const l = lessonById(t.lesson);
      return h('li', {}, h('a', { class: 'toc-row', href: `#/leccion/${l.id}` },
        h('span', { class: 'num' }, String(i + 1)),
        h('span', { class: 'title' }, t.title, h('span', { class: 'desc' }, `Lección ${l.number} · ${l.title}`))));
    })),
  ));
}
