// Un video por unidad (sección) de cada módulo, publicado en YouTube. Aparece
// en el menú dentro de su sección y en cada una de sus lecciones.
//
// Para publicar un video nuevo:
//   1. Súbelo a YouTube (los originales se guardan en videos/, que no se sube a git).
//   2. Añade aquí una entrada. `module` y `unit` deben coincidir con content/curriculum.js.
//   3. En `youtube` va el identificador del video: en https://youtu.be/ABC123 es 'ABC123'.
//   4. En `parts`, el segundo en que empieza la explicación de cada lección.
// Un video sin identificador no se muestra.

export const videos = [
  {
    id: 'informacion-y-representacion',
    youtube: 'XYiZSW15puI',
    module: 'm01',
    unit: 'Información y representación',
    duration: '12:21',
    parts: [
      { time: 28, lesson: 'representacion-informacion' },
      { time: 280, lesson: 'sistema-binario' },
      { time: 459, lesson: 'texto-ascii-unicode' },
      { time: 592, lesson: 'imagenes-y-datos' },
    ],
  },
  {
    id: 'logica-digital',
    youtube: '-J-QzCxOd7I',
    module: 'm01',
    unit: 'Lógica digital',
    duration: '7:41',
    parts: [
      { time: 23, lesson: 'algebra-booleana' },
      { time: 151, lesson: 'compuertas-logicas' },
      { time: 297, lesson: 'circuitos-logicos' },
    ],
  },
];

export const publishedVideos = videos.filter((v) => v.youtube);
