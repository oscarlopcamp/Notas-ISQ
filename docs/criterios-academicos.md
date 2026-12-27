# Criterios académicos y de verificación

## Referencias

1. **Solo obras reales y comprobadas.** Antes de añadir una referencia a `references/references.js` se verifican sus metadatos:
   - DOI: debe resolverse en Crossref (`https://api.crossref.org/works/<doi>`), y título, autores, año, revista, volumen y páginas deben coincidir.
   - Libros sin DOI: se comprueba el ISBN (por ejemplo, en Open Library) y la edición.
   - Documentación, estándares y notas: se comprueba que el enlace oficial responde y que la versión es la vigente.
2. Se registra en `verification` el método y la fecha. Las referencias sin verificar no pueden citarse en una lección publicada; las pruebas automáticas lo impiden.
3. **`supports`** describe qué afirmaciones respalda la obra. Una referencia no se cita para algo que no contiene.
4. En cada lección, `references[].use` explica para qué se cita la obra en esa lección concreta. Cuando sea útil, la cita lleva localizador: `[@nielsen2010, recuadro 12.1]`.
5. Nunca se inventan DOI, páginas ni resultados. Si una fuente no se puede verificar, se dice explícitamente.
6. Las versiones de los estándares cambian: Unicode, Qiskit y las recomendaciones del NIST se revisan antes de publicar cada etapa.

## Código

- Todo fragmento de código con salida se **ejecuta** y su salida se copia literalmente. En el archivo de la lección se anotan el intérprete y la fecha.
- El código de Qiskit se comprueba con la versión vigente y se indica qué versión se usó. No se usan APIs obsoletas.
- El código en Python puro se ejecuta de verdad en el navegador, con Pyodide. El de Qiskit se muestra para ejecutarlo en local. Los simuladores JavaScript documentan sus capacidades y limitaciones.

## Contenido

Antes de publicar una lección se revisa:

1. ¿Por qué necesita aprender esto un ingeniero de software?
2. ¿Qué conocimientos previos requiere?
3. ¿Qué problema motiva el concepto?
4. ¿Se explica primero de forma intuitiva?
5. ¿Tiene ejemplos?
6. ¿Tiene visualizaciones útiles, y no solo decorativas?
7. ¿Las matemáticas aparecen cuando corresponde?
8. ¿Se explican todos los símbolos?
9. ¿Los ejemplos son correctos y están comprobados?
10. ¿Se aclaran las limitaciones y las simplificaciones?
11. ¿Se conecta con otras lecciones (contexto, avances, relacionadas)?
12. ¿Tiene referencias reales y verificadas?
13. ¿Tiene suficiente profundidad?
14. ¿Evita repeticiones innecesarias?
15. ¿Puede usarse como material de estudio autónomo?

### Simplificaciones prohibidas (Regla 5)

No se afirma que un qubit «es 0 y 1 a la vez», que una computadora cuántica «prueba todas las soluciones», que todo algoritmo cuántico es más rápido, que la computación cuántica sustituirá a la clásica, que la probabilidad cuántica se debe solo al ruido, que el entrelazamiento transmite información instantáneamente, que toda correlación implica entrelazamiento, que todos los estados entrelazados tienen amplitudes $1/\sqrt{2}$, que PQC y QKD son equivalentes, ni que la teleportación transporta materia. Las analogías se permiten si indican sus límites.

### Estatus epistémico (Regla 9)

Los recuadros distinguen: conocimiento establecido, modelo simplificado, resultado experimental, propuesta académica, tecnología emergente y problema abierto.

## Registro de verificación de la Etapa 1 (2026-10-14)

- DOI comprobados en Crossref: Shannon 1948 y 1938; von Neumann (reedición de 1993); RFC 3629; Nielsen y Chuang; Mermin; Feynman 1982; Deutsch 1985; Shor 1994 y 1997; Grover 1996; Bennett y Brassard (reedición de 2014); Ekert 1991; FIPS 203, 204 y 205; IEEE 754-2019. El DOI de RFC 20 se resuelve en doi.org y su ficha en rfc-editor.org.
- ISBN comprobados en Open Library: Bryant y O'Hallaron (3.ª ed.), Patterson y Hennessy (RISC-V, 2.ª ed.), Petzold (2.ª ed.), Harris y Harris (2.ª ed.), Rieffel y Polak.
- Unicode: la versión vigente es la 18.0.0 (16 de septiembre de 2026, 172 808 caracteres), según la página oficial.
- Enlaces oficiales comprobados: documentación de Qiskit, IBM Quantum Learning, Qiskit Aer, notas de Preskill (www.preskill.caltech.edu/ph229/), páginas de los FIPS en csrc.nist.gov.
- Código de la lección 1.1 ejecutado con CPython 3.14. Valores numéricos (ASCII, bytes UTF-8, $\log_2 26$, $\log_2 6$, $1\,114\,112$) comprobados con el mismo intérprete y con las pruebas automáticas.

## Registro de verificación de la lección 1.2 (2026-10-14)

- DOI comprobados en Crossref: Goldberg (1991), ACM Computing Surveys 23(1):5–48; Higham (2002), SIAM, 2.ª ed.
- Documentación comprobada (enlace y texto citado): tutorial de Python §15 (valor exacto de 0.1), «Built-in Types» («Integers have unlimited precision»), `math.isclose` (fórmula y tolerancias por defecto), cppreference «Arithmetic operators» (desbordamiento con signo = comportamiento indefinido), API de `AerSimulator` (métodos «statevector», «stabilizer» y «matrix_product_state»; precisión «double» por defecto).
- Se descartó una afirmación sobre `Math.abs(Integer.MIN_VALUE)` en Java porque no se encontró el texto en la documentación consultada.
- Código ejecutado con CPython 3.14: los cinco programas del nivel 3 y la solución del ejercicio 8 (comprobada para las 65 536 parejas).
- Patrones IEEE 754 (3DCCCCCD, C0200000, 3E200000, 3FB999999999999A), valores exactos almacenados, 2^−149, máximo de binary32 y fechas del problema de 2038 comprobados con `struct`, `decimal` y `datetime`, y repetidos en las pruebas automáticas (`tests/numbers.test.js`).

## Registro de verificación de las lecciones 1.3–1.11 (2026-10-14)

- **DOI comprobados en Crossref:** Toffoli (1980), Landauer (1961), Bennett (1973), Backus (1978), Turing (Crossref registra 1937; leído en 1936), Cook (1971), Bernstein y Vazirani (1997), Bennett, Bernstein, Brassard y Vazirani (1997), Nyquist (1928), Shannon (1949), Huffman (1952), Ziv y Lempel (1977), RFC 2781, Arora y Barak (2009), Moore (reedición de 1998), Dennard et al. (1974), Hennessy y Patterson (2019), Karnaugh (1953), Quine (1952) y McCluskey (1956).
- **ISBN comprobados en Open Library:** Sipser (3.ª ed., 2013), Cormen et al. (4.ª ed., 2022), Aho et al. (2.ª ed., 2006), Tanenbaum y Bos (4.ª ed., 2015) y Hennessy y Patterson (5.ª ed., 2012).
- **Documentos oficiales consultados:** UAX #15, UAX #29, UTS #39 (versión 18.0.0, 2026-08-27; se usa en lugar de UTR #36, estabilizado desde 2014), MDN «String: length», PNG 3.ª edición (Recomendación del W3C, 24-06-2025), Project Gutenberg n.º 15114 (Boole), especificaciones ratificadas de RISC-V, documentación de `dis` y «Built-in Types» de Python (límite de 4300 cifras en la conversión de enteros a texto).
- **Tabla Windows-1252 (0x80–0x9F):** generada con el códec cp1252 de CPython, no escrita a mano.
- **Código:** todos los programas de las lecciones se ejecutaron con CPython 3.14.0 y sus salidas se copiaron literalmente. Gracias a ello se detectaron y corrigieron dos errores antes de publicar: la conversión `str()` de 100 000! falla sin `sys.set_int_max_str_digits(0)`, y una derivación de XOR con NAND estaba mal escrita.
- **Cifras recalculadas:** pares sustitutos y bytes UTF-8 (😀, 𝄞), tamaños de imágenes y audio, tasas de aciertos de caché (75 % / 0 %, 87,5 %, matriz 16×16), cruce de $n^{10}$ y $2^n$ ($n = 59$), $2^{54}$ operaciones por año y límite de Landauer ($2{,}871 \times 10^{-21}$ J).
- **Pruebas automáticas:** la MiniCPU en JavaScript produce las mismas codificaciones, salidas y número de instrucciones que la versión en Python. Quine–McCluskey se verifica para las 256 funciones de 3 variables, y la regla de desbordamiento, el sumador completo y la universalidad de NAND, en todas sus combinaciones.
- **Diagrama de clases de complejidad:** la geometría se comprobó numéricamente (P dentro de NP y de BQP; NP-completos fuera de BQP) y el pie distingue lo demostrado de lo conjeturado.

## Registro de verificación de las lecciones 2.1 y 2.2 (2026-10-14)

- **DOI comprobados en Crossref (21):** EPR (1935), Bell (1964), Grangier, Roger y Aspect (1986), Benioff (1980), Wootters y Zurek (1982), Dieks (1982), Wiesner (1983), Deutsch y Jozsa (1992), Bennett et al. (1993), Simon (1997), Shor (1995), Cirac y Zoller (1995), Aharonov y Ben-Or (1997), Chuang et al. (1998), Nakamura et al. (1999), DiVincenzo (2000), Vandersypen et al. (2001), Preskill (2018), Arute et al. (2019), Pan et al. (2022) y Google Quantum AI (2025).
- **Afirmaciones cuantitativas contrastadas con el resumen original:** Arute et al. (53 qubits, unos 200 s frente a unos 10 000 años; nature.com), Pan et al. (unas 15 horas con 512 GPU; arXiv:2111.03011), Google (factor Λ = 2,14 de distancia 5 a 7; arXiv:2408.13687) y Preskill (resumen en Crossref).
- **Cita de Feynman:** comprobada en el texto del artículo de 1982 antes de reproducirla.
- **Código:** los cuatro programas de las lecciones se ejecutaron con CPython 3.14. Las probabilidades del interferómetro (1, 0; 0, 1; 1/4, 1/4), el argumento del problema de Deutsch y el error $2^{1-k}$ del algoritmo aleatorio de Deutsch–Jozsa coinciden con las pruebas automáticas (`tests/module2.test.js`).
- **Matices añadidos para evitar simplificaciones:** la ventaja de Deutsch–Jozsa desaparece frente a algoritmos clásicos aleatorios; la «supremacía» de 2019 se presenta junto con su respuesta clásica de 2022; la cota de Holevo limita a $n$ bits la información extraíble de $n$ qubits.
- **Nueva comprobación automática:** `tests/responsive.html` detecta texto residual («null», «undefined») en la página. Permitió corregir dos simuladores que lo mostraban.

## Ejecución de código en el navegador (2026-10-14)

- Los bloques de Python se ejecutan con Pyodide 0.27.7 (CPython 3.12.7) en un *worker*; no se simula ninguna ejecución.
- `tests/python.html` ejecutó los 36 ejemplos publicados: 35 producen exactamente la salida publicada (obtenida con CPython 3.14) y 1 difiere de forma conocida y documentada (el bytecode de `dis`, lección 1.10, que ahora explica la diferencia).
- La salida esperada de cada bloque se etiqueta con la versión con que se obtuvo (CPython 3.14), y la salida propia del lector, con la versión de Python del navegador.

## Lecciones 2.3 y 2.4 y revisión de la complejidad del código (2026-10-14)

- **DOI comprobados en Crossref:** Dirac (1929), Lloyd (1996), Reiher et al. (2017), Lee et al. (2021), Lee et al. (2023), Peruzzo et al. (2014), Babbush et al. (2021), Hoefler, Häner y Troyer (2023), Aaronson (2015) y Høyer, Neerbek y Shi (2001). Farhi et al. (2014) se consultó en arXiv. Las listas completas de autores también se comprobaron en Crossref.
- **Afirmaciones contrastadas con el resumen original (arXiv):** recursos para FeMoco (≈ 4 millones de qubits físicos, < 4 días, ciclos de 1 µs y errores ≤ 0,1 %), ausencia de pruebas de ventaja exponencial general en química, ventajas cuadráticas insuficientes y cuárticas prometedoras, «pocos datos y ventajas mayores que cuadráticas», y Ω(N log N) para ordenar.
- **Cita de Dirac:** se parafrasea, no se cita textualmente, porque el texto original no se pudo consultar.
- **Política de código:** un bloque breve por lección cuando basta; sin anotaciones de tipo ni operadores de bits cuando no son el objeto de la lección; variables con nombre en lugar de expresiones densas. Se simplificaron 6 bloques (lecciones 1.1, 1.2, 1.3, 1.11 y 2.2) y una solución de ejercicio. Las salidas se volvieron a obtener con CPython 3.14 y `tests/python.html` las comprobó en el navegador (39 coincidencias).

## Lecciones 2.5 y 2.6: el sistema de cómputo (2026-10-14)

- **DOI comprobados en Crossref:** Ladd et al. (2010), Kjaergaard et al. (2020), Bruzewicz et al. (2019), Henriet et al. (2020), Slussarenko y Pryde (2019), Kok et al. (2007), Burkard et al. (2023) y Cross et al. (2019). Las listas de autores también se comprobaron en Crossref.
- **Afirmaciones contrastadas con el resumen original (arXiv):** lo que se dice de cada tecnología en el explorador (por ejemplo, el rango de 100 a 1000 qubits de los átomos neutros, la dificultad de las puertas de dos fotones o la coherencia larga de los espines), la definición del volumen cuántico, y la latencia de decodificación (63 µs) y el ciclo (1,1 µs) del experimento de corrección de errores de 2024.
- **Servicios en la nube:** los enlaces de IBM Quantum Platform, Amazon Braket y Azure Quantum responden. Su oferta cambia con el tiempo, así que la lección no enumera equipos.
- **Sin cifras volátiles:** la lección 2.6 describe las tecnologías de forma cualitativa y no da el número de qubits, las tasas de error ni los récords de equipos concretos. Los procesadores del simulador son ficticios y se declaran como tales.
- **Modelos simplificados declarados:** la QPU del bucle híbrido (P(1) = sin²(θ/2) con ruido de repeticiones) y el éxito de un circuito, (1 − ε)^G con errores independientes. Su lógica está en `src/utils/hardware.js` y se prueba en `tests/module2.test.js`.
- **Código:** `bucle.py` y `exito.py` se ejecutaron con CPython 3.14 y `tests/python.html` los comprobó en Pyodide (41 coincidencias en total).


## Revisión: sin temas adelantados (2026-10-14)

Criterio nuevo: una lección no usa conceptos cuyas bases todavía no se han presentado en el orden del libro. Si un tema no se puede omitir, se presenta a gran escala (la idea, en palabras cotidianas) y se indica dónde se explicará.

- **Módulo 1:** la sección cuántica de la lección 1.2 ya no menciona Qiskit Aer, el vector de estado ni los métodos de simulación; conserva la tabla de memoria en palabras sencillas. Se simplificaron los avances de las lecciones 1.6 (sin «unitarias»), 1.8 y 1.10 (sin «transpilar» ni «compuertas nativas») y la presentación de BQP, Shor y Grover en la 1.11.
- **Módulo 2:** sin notación |0⟩, «cota de Holevo», «variables ocultas locales», «Hadamard», «qubit lógico/físico», «código de superficie», «redes de tensores», VQE, QAOA ni «transpilación» en el texto de las lecciones (siguen en el glosario y en la bibliografía). «Puertas» pasa a «operaciones» en la 2.6. El simulador del bucle híbrido usa una «perilla de ajuste» en lugar de un ángulo θ en radianes. Se explica «tolerante a fallos» la primera vez que aparece (2.1).
- **Código:** `bucle.py`, `exito.py` y `tolerancia.py` cambiaron solo nombres de variables y textos; sus salidas se volvieron a obtener con CPython 3.14 y `tests/python.html` las comprobó (41 coincidencias).

## Unidad 3.1: el qubit (2026-10-15)

- **DOI comprobados en Crossref:** Schumacher (1995), origen del término «qubit»; Dirac (1939), notación de bras y kets; Born (1926), interpretación probabilística; y Bloch (1946), que da nombre a la esfera.
- **Sin temas adelantados:** la lección 3.1 no usa todavía la notación |0⟩, que se presenta en la 3.2. Las amplitudes son reales en toda la unidad. Los números complejos (Módulo 4) y la fase (lección 3.6) aparecen solo a gran escala, y la fórmula general de la esfera de Bloch va en «Para profundizar».
- **Código:** `medir.py`, `kets.py`, `amplitudes.py` y `bloch.py` se ejecutaron con CPython 3.14, y `tests/python.html` los comprobó en Pyodide (45 coincidencias en total). La lógica de los simuladores está en `src/utils/qubit.js` y se prueba en `tests/module3.test.js`.

## Unidad 3.2: propiedades cuánticas (2026-10-16)

- **DOI comprobados en Crossref:** Aspect, Dalibard y Roger (1982) y Hensen et al. (2015), pruebas experimentales de las desigualdades de Bell. También se comprobó la nota de prensa del Nobel de Física de 2022 en nobelprize.org.
- **Sin temas adelantados:** la unidad usa una sola operación nueva, la «mezcla» (el divisor de haz de la lección 2.1). No se nombra la compuerta de Hadamard ni se usan matrices o números complejos fuera de «Para profundizar». La lección 3.7 presenta solo lo mínimo de dos qubits; los sistemas de n qubits quedan para la 3.9.
- **Honestidad epistémica:** el simulador de la lección 3.7 distingue el par entrelazado de *un* par clásico concreto. La lección aclara que la imposibilidad de imitarlo con *cualquier* estrategia clásica es el teorema de Bell, que se cita y se deja para el Módulo 6.
- **Código:** `superposicion.py`, `fase.py`, `entrelazamiento.py` e `interferencia.py` se ejecutaron con CPython 3.14, y `tests/python.html` los comprobó en Pyodide (49 coincidencias en total).

## Unidad 3.3: sistemas de varios qubits (2026-10-18)

- **Convenio de orden:** se consultó la guía oficial «Bit-ordering in the Qiskit SDK» (Qiskit 2.5). En ella, el qubit 0 es el bit de la derecha de la cadena, y la amplitud de índice x corresponde a |x⟩. La guía advierte de que algunas primitivas devuelven el orden contrario, y la lección lo recoge. El libro adopta este convenio desde la lección 3.9.
- **Comprobación cruzada:** el primer resultado de `varios_qubits.py` coincide con el ejemplo de la guía de Qiskit (qubit 0 en |+⟩ y qubit 1 en |0⟩ dan 00 y 01).
- **Sin temas adelantados:** el producto tensorial solo se nombra en «Para profundizar» (Módulo 4).
- **Código:** `varios_qubits.py` se ejecutó con CPython 3.14 y se comprobó en Pyodide (50 coincidencias en total).

## Unidad 3.4: circuitos cuánticos (2026-10-20)

- **Convenio de dibujo:** según la guía «Bit-ordering in the Qiskit SDK», el qubit 0 es la línea de arriba de los diagramas, aunque sea el bit de la derecha en las cadenas. La lección lo advierte, y el cuestionario incluye el ejemplo de la guía: una X en q1 da «10».
- **Sin temas adelantados:** el circuito solo usa operaciones ya presentadas, con sus símbolos estándar: la mezcla (H), el cambio de signo (Z), el intercambio (X) y la CNOT de la lección 1.6. Sus nombres y las demás compuertas quedan para la unidad 3.5. Los circuitos dinámicos solo se mencionan.
- **Comprobación:** el simulador del navegador (`src/utils/circuit.js`) se prueba frente a los resultados conocidos (Bell, GHZ, HZH = X), y las respuestas del cuestionario se verifican con él. `circuito.py` se ejecutó con CPython 3.14 y se comprobó en Pyodide (51 coincidencias).
- **Corrección de presentación:** la etiqueta corta de la guía de Qiskit se redujo a «Bit-ordering», porque las citas no se parten de línea y desbordaban a 360 px.

## Unidades 3.5 a 3.8: compuertas, medición, ruido y hardware (2026-12-20)

- **Referencias nuevas, verificadas en Crossref y en arXiv:** Krantz et al. (2019), *Applied Physics Reviews* 6(2):021318 (arXiv:1904.06560); Barenco et al. (1995), *Physical Review A* 52(5):3457–3467; Fowler et al. (2012), *Physical Review A* 86(3):032324 (arXiv:1208.0928); Temme, Bravyi y Gambetta (2017), *Physical Review Letters* 119(18):180509 (arXiv:1612.02058). Página consultada: biblioteca de circuitos de Qiskit (`qiskit.circuit.library`), con los nombres `x`, `y`, `z`, `h`, `s`, `sdg`, `t`, `tdg`, `cx`, `cz`, `swap` y `ccx`.
- **Sin temas adelantados:**
  - S y T se presentan como giros de la fase relativa en grados (lección 3.6).
  - Y se presenta como «Z y después X, salvo fase global».
  - Los números complejos, las matrices de 2 × 2 y de 4 × 4, el producto tensorial, los proyectores y las matrices de densidad solo aparecen en «Para profundizar» (Módulo 4).
  - El simulador de la esfera muestra altura y fase, y no amplitudes complejas, cuando la fase no es 0° ni 180°.
  - Los códigos de superficie se presentan a gran escala.
- **Cifras de hardware:** como en la lección 2.6, se dan órdenes de magnitud ilustrativos tomados de artículos de revisión (coherencia de microsegundos y compuertas de decenas a cientos de nanosegundos en superconductores; coherencia de segundos y compuertas más lentas en iones). No se dan cifras de equipos concretos.
- **Modelos simplificados (indicados en los pies):**
  - Decaimientos exponenciales con T1 y T2 fijos, con T2 ≤ 2·T1.
  - Ruido de histograma: una fracción de ejecuciones con una cadena al azar, más errores de lectura independientes por bit.
  - Código de repetición: solo frente a errores de bit, con errores independientes.
  - Enrutado: un 1 % de error por CNOT y errores independientes.
- **Comprobación:**
  - `src/utils/circuit.js` (Y, S, T, S†, T†, CZ, SWAP y Toffoli), `gates.js`, `measurement.js`, `noise.js` y `routing.js` se prueban en `tests/module3.test.js`. Entre otras cosas se comprueban las identidades H Z H = X, H X H = Z, Y ≅ Z·X, T² = S, S² = Z y H·CZ·H = CNOT, que un SWAP equivale a tres CNOT, la tabla de la Toffoli y la fórmula 3p² − 2p³.
  - Las respuestas numéricas de los ejercicios se calcularon con CPython 3.14.
  - Los nueve programas nuevos se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (60 coincidencias en total).

## Reordenación del programa (2026-12-20)

Con criterio pedagógico de lo concreto a lo abstracto (concepto → código → formalización → aplicaciones):

- **Programación (Python y Qiskit) pasa a ser el Módulo 4 y Matemáticas el Módulo 5.** El lector programa lo que entendió en el Módulo 3 antes de formalizarlo. Las matemáticas siguen llegando antes de los algoritmos (Módulo 7), que es donde se necesitan.
- **La distribución cuántica de claves (BB84, E91 y su seguridad) pasa del Módulo 6 al 9**, como unidad 9.3, justo antes de la comparación entre PQC y QKD. El Módulo 6 se queda con los protocolos de comunicación (teleportación y codificación superdensa) e incorpora las desigualdades de Bell como tema.
- **Los algoritmos variacionales (circuitos variacionales y programas híbridos) pasan de Programación a Algoritmos**, como unidad 7.3, porque necesitan las matemáticas del Módulo 5.
- No cambia ningún identificador de lección (las URL y el progreso guardado siguen siendo válidos), ni el total de 102 lecciones. Se actualizaron las referencias «Módulo N» del contenido ya publicado. Los registros fechados anteriores de este documento conservan la numeración que tenían al escribirse.

## Ajuste de nivel para ingenieros de software sin conocimientos de cuántica (2026-12-20)

- **«En 1 minuto» en las 36 lecciones publicadas:** tres ideas clave sin fórmulas, bajo el título. Las pruebas exigen de 2 a 4 ideas y ninguna fórmula.
- **Nivel 1 sin trigonometría:** las menciones a cos²(θ/2) y cos²(φ/2) en «Comprender», en el contexto o en el resumen (lecciones 3.4, 3.6, 3.8 y 3.12) se sustituyeron por su efecto en palabras (100 % → 50 % → 0 %). Las fórmulas siguen en el nivel 2.
- **Recordatorios de matemáticas** (recuadro `math`), justo donde se necesitan:
  - Cuadrados y raíces, y por qué 1/√2 ≈ 0,707 (lección 3.3).
  - Ángulos θ y φ como latitud y longitud (lección 3.4).
  - Decaimiento exponencial (lección 3.16).
- **Sin cambios:** la notación ya presentada (|0⟩, amplitudes, 2ⁿ) se mantiene en el nivel 1, porque es imprescindible y se enseña en las lecciones 3.2 y 3.3. El Módulo 1 tampoco cambia.

## Alcance del libro: ocho módulos (2026-12-20)

- El libro se titula «Del bit al qubit: ingeniería de software cuántico» y se concibe como obra de referencia.
- Se elimina el módulo de ciberseguridad cuántica, incluida la unidad de distribución cuántica de claves. No tenía lecciones escritas. Las menciones que lo anunciaban en el contenido publicado se reformularon para no depender de él (lecciones 1.3, 1.11, 2.2, 3.7 y 3.14, la línea de tiempo y el clasificador de ventajas). Los hechos históricos de la línea de tiempo (BB84, E91 y los estándares de criptografía poscuántica) se conservan.
- El Módulo 8 pasa de 12 a 18 lecciones, organizadas según el ciclo de vida del software: fundamentos, requisitos y diseño, arquitectura, pruebas y depuración, construcción, despliegue y operación, y mantenimiento y calidad.
- Programa resultante: 8 módulos y 91 lecciones.

## Módulo 4: programación con Qiskit (2026-12-20)

- **Versiones:** Qiskit 2.6.3, Qiskit Aer 0.18.4 y qiskit-ibm-runtime 0.53.0 (las vigentes en PyPI ese día), sobre CPython 3.14, en un entorno virtual aislado. Todos los programas de Qiskit que se muestran con salida se ejecutaron y su salida se copió literalmente.
- **Código ejecutable:** los 8 programas en Python puro se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (68 coincidencias en total). En la lección 4.3, el programa en Python puro y el de Qiskit dan exactamente la misma tabla.
- **Datos obtenidos con Qiskit y usados en simuladores y cuestionarios:**
  - Traducción de cada compuerta a las bases {rz, sx, x, cx} y {rz, sx, x, cz} con `optimization_level=0` (por ejemplo, Toffoli = 6 CNOT, 11 rz y 2 sx).
  - Niveles de optimización en un chip de 5 qubits en línea (`GenericBackendV2`, semilla 1): 14 CNOT con el nivel 0 y 2 con los niveles 1 a 3.
  - Comparaciones con `Operator`: H,Z,H == X; X,Z y Z,X equivalentes pero no idénticas; Y y Z,X equivalentes pero no idénticas; p(π/2) == S.
  - Respuestas de los cuestionarios de lectura de código.
- **Hardware real:** el ejemplo de la lección 4.7 no se envió a una QPU (requiere cuenta). Se comprobaron su API (`save_account`, con el canal `ibm_quantum_platform`; `least_busy`; `SamplerV2(mode=…)`) y su compilación con un chip ficticio. La lección indica que no tiene salida publicada.
- **Documentación consultada:** guías de instalación, primitivas, transpilación y modelos de ruido de IBM Quantum, y la documentación de `venv` de Python. La guía de primitivas cambió de dirección: se usa la vigente.
- **Sin temas adelantados:**
  - Las compuertas con ángulo se presentan como giros de la esfera de Bloch; sus matrices van en «Para profundizar».
  - Statevector se presenta como la lista de amplitudes de la lección 3.2, y el «+0.j» se explica sin entrar en los números complejos.
  - El Estimator solo se nombra.
  - Los ejemplos en Python puro usan amplitudes reales.

## Módulo 5: matemáticas (2026-12-23)

- **Enfoque:** las matemáticas formalizan lo que el lector ya vio (Módulo 3) y programó (Módulo 4).
  - En «Comprender» se trabaja con flechas, tablas y simuladores.
  - En el nivel 2, una fórmula clave con un ejemplo numérico, y las demostraciones en «Para profundizar».
  - Hay recordatorios de matemáticas donde hacen falta (por ejemplo, seno y coseno en la lección 5.1 y grados y radianes en la 4.3).
- **Código:** los 12 programas usan solo la biblioteca estándar de Python (complejos con `j`, `math`, `cmath`), sin NumPy. Se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (80 coincidencias en total). Donde los redondeos podían mostrar «-0», se suma 0 al redondear, y la lección lo explica.
- **Contraste con Qiskit 2.6.3:** se comprobó que coinciden con lo calculado en las lecciones:
  - `Operator(qc).data` de H seguida de S (la matriz S·H) y de H sobre q0 (I ⊗ H).
  - `Statevector.tensor`.
  - `DensityMatrix` y `partial_trace` del par de Bell (pureza 1 del par y 0,5 de cada qubit).
  - Las matrices de RZ(π/2) y RY(π/3).
  - La CNOT en el orden de Qiskit, `I ⊗ |0⟩⟨0| + X ⊗ |1⟩⟨1|`.
- **Simuladores:** la biblioteca `src/utils/linalg.js` (complejos, vectores, matrices, producto tensorial, autovalores de 2×2, matrices de densidad) se prueba en `tests/module5.test.js` con los mismos valores que los programas de las lecciones.
- **Referencia nueva:** documentación de `cmath` de Python (página consultada).
- **Convenios:** el producto tensorial sigue el orden de Qiskit (q0 a la derecha), y las lecciones advierten de que Nielsen y Chuang usan el contrario. El plano de amplitudes reales de los simuladores no es la esfera de Bloch, y se indica explícitamente.

## Módulo 6: protocolos de comunicación (2026-12-23)

- **Contenido:** cuatro lecciones (qué es un protocolo, el par de Bell como recurso, teleportación y codificación superdensa). Se excluyen la distribución de claves y cualquier enfoque de seguridad, que quedan para otro libro.
- **Requisitos previos:** solo se usa lo ya visto (estados de Bell, medición parcial, no clonación, producto tensorial, medición en bases giradas y matrices de densidad). La cota de Holevo se menciona a gran escala, en un recuadro de anticipo, sin demostración.
- **Desigualdades de Bell:** se presentan con el juego CHSH. En «Comprender» solo se ven las probabilidades del simulador. La fórmula de S y la deducción de cos²(α − β) van en el nivel 2 y en «Para profundizar».
- **Código:** los cuatro programas usan solo la biblioteca estándar. Se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (84 coincidencias en total). La semilla de la teleportación se eligió para que se vean los cuatro resultados de Alice.
- **Contraste con Qiskit 2.6.3 y Qiskit Aer 0.18.4:**
  - Codificación superdensa con `StatevectorSampler`: los cuatro mensajes se leen con probabilidad 1.
  - Teleportación como circuito dinámico (`if_test`) con `AerSimulator`: Bob recupera el estado en los 1000 shots. Se comprobó que `StatevectorSampler` no admite circuitos dinámicos (`ControlFlowOp`).
  - Juego CHSH con `ry(−2α)`: 3418 victorias de 4000.
  - Interceptación del qubit en la codificación superdensa: Bob acierta el bit de la X y el de la Z sale al azar.
- **Simuladores:** la lógica está en `src/utils/protocols.js`, sobre el simulador de `src/utils/circuit.js`, y se prueba en `tests/module6.test.js`.
- **Referencias nuevas:** Bennett y Wiesner (1992), CHSH (1969), Tsirelson (1980), Bouwmeester et al. (1997), Ren et al. (2017) y Mattle et al. (1996), con DOI resueltos en OpenAlex, y la guía de Qiskit sobre circuitos dinámicos (página consultada).
  - Del experimento de Mattle et al. solo se afirma lo que dice el resumen: uno de tres mensajes, unos 1,58 bits.

## Módulo 7: algoritmos cuánticos (2026-12-24)

- **Contenido:** trece lecciones en cuatro unidades: introducción (algoritmo cuántico y oráculos, amplificación de amplitudes, QFT y estimación de fase), Grover (problema, circuito y Qiskit con ruido), Shor (motivación, período, circuito y recursos) y algoritmos variacionales (circuitos parametrizados y bucle híbrido).
- **Requisitos previos:** se introducen aquí los oráculos, el retroceso de fase y las fracciones continuas. Lo demás ya se había visto: interferencia, compuertas multicontroladas, autovalores, valor esperado, Estimator y `Parameter`. Las mesetas estériles y las aplicaciones químicas solo se mencionan a gran escala, en recuadros de anticipo.
- **Criptografía:** solo a gran escala, en las lecciones 7.8 y 7.11. Se explica por qué Shor afecta a RSA y que existen estándares resistentes (FIPS 203 a 205), pero no se tratan la migración ni otros temas de seguridad.
- **Código:** los trece programas usan solo la biblioteca estándar. Se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (97 coincidencias en total).
- **Contraste con Qiskit 2.6.3 y Qiskit Aer 0.18.4:**
  - Deutsch–Jozsa: 000 en los 1000 shots con la función constante y 101 con la balanceada.
  - QFT: `QFTGate` usa el mismo convenio de signos que el simulador; la QFT de 3 qubits son 3 H, 3 `cp` y 1 SWAP.
  - Estimación de fase: la de T es exacta (001); la de 1/3 da 011 en 692 de 1000 shots.
  - Grover a mano: 955 de 1000 shots para 101.
  - `grover_operator` con ruido despolarizante (2 % en las CNOT): una iteración da 635 aciertos y dos, 610, frente a 780 y 948 sin ruido.
  - Shor para N = 15 con `UnitaryGate` controlada: cuatro picos de unos 250 shots.
  - `StatevectorEstimator`: paisaje de X + Z, y descenso por gradiente con la regla del desplazamiento de parámetros hasta −√3.
- **Rigor:**
  - Las cifras de recursos de Shor se toman de los resúmenes de Gidney y Ekerå (2021) y Gidney (2025), con sus supuestos de hardware.
  - Las demostraciones con 15 y 21 se presentan con la crítica de Smolin et al. (2013).
  - Las afirmaciones sobre el orden y la factorización se limitan a lo demostrado: encontrar el orden es al menos tan difícil como factorizar.
- **Simuladores:** trece, con la lógica en `src/utils/algorithms.js` y las gráficas SVG compartidas en `src/visualizations/algo-charts.js`. Se prueban en `tests/module7.test.js` (34 pruebas) y en las pruebas de interacción.
- **Referencias nuevas:**
  - Diecisiete artículos, con DOI resueltos en OpenAlex y metadatos comprobados en Crossref o en arXiv: Cleve et al., Kitaev, Coppersmith, Brassard et al., Boyer et al., Zalka, RSA, Beauregard, Gidney y Ekerå, Gidney, Martín-López et al., Smolin et al., Boudot et al., McClean et al., Cerezo et al., Schuld et al. y Mitarai et al.
  - Cuatro páginas de la documentación de Qiskit, consultadas: `QFTGate`, `grover_operator`, `UnitaryGate` y `StatevectorEstimator`.
- **Estilo:** en móvil, las etiquetas de cita pueden partirse en varias líneas. Así no se desbordan las largas, como «National Institute of Standards and Technology».

## Módulo 8: ingeniería de software cuántico (2026-12-24)

- **Contenido:** dieciocho lecciones, ordenadas según el ciclo de vida:
  - fundamentos;
  - requisitos y diseño;
  - arquitectura;
  - pruebas y depuración;
  - construcción, despliegue y operación;
  - mantenimiento y calidad.
- **Base académica:**
  - **Ciclo de vida:** las fases de los dos ciclos (aplicación y circuito) se tomaron del texto completo del capítulo de Weder et al. (2022), no de memoria.
  - **Code smells:** los nombres y siglas salen del código fuente de la herramienta QSmell. Las cifras de prevalencia, del resumen de Chen et al. (2023).
  - **Retos abiertos:** las áreas de la lección 8.18 siguen el índice de la hoja de ruta de Murillo et al. (2025).
  - **Resúmenes:** cada afirmación atribuida a un artículo se contrastó con su resumen (OpenAlex o arXiv). Por ejemplo, Paltenghi y Pradel, Sodhi y Kapur, Khan et al., Proctor et al. y Burgholzer y Wille.
  - **Afirmación retirada:** una afirmación sobre De Stefano et al. (2022) se retiró porque no se pudo contrastar con su resumen.
- **Datos y supuestos:**
  - Los precios del simulador de costes son supuestos editables.
  - La estructura de precios (por tarea y shot, simuladores por minuto) sigue la página de Amazon Braket.
  - Los modos de ejecución siguen la documentación de IBM Quantum.
  - Los datos del monitor de deriva son sintéticos y se indica en el propio simulador.
- **Código:**
  - Los dieciocho programas usan solo la biblioteca estándar, sin operadores de bits.
  - Se ejecutaron con CPython 3.14 y se comprobaron en Pyodide (115 coincidencias en total).
- **Contraste con Qiskit 2.6.3, Qiskit Aer 0.18.4 y qiskit-ibm-runtime 0.53.0:**
  - **Niveles de abstracción:** QFTGate y MCXGate transpilados con todos los qubits conectados y en cadena. Las cifras del simulador son las de Qiskit.
  - **Codificaciones:** con StatePreparation, 1, 4, 11 y 26 CNOT para 4, 8, 16 y 32 valores.
  - **Modo local:** una sesión con FakeManilaV2; la documentación indica que en este modo la sesión se ignora.
  - **Equivalencias:** Operator.equiv coincide con el simulador en las cinco parejas.
  - **Niveles de optimización:** el circuito con redundancias tiene 18 compuertas con el nivel 0 y 6 desde el nivel 1.
  - **Semilla del transpilador:** con las semillas de 1 a 10 salen 20 o 24 CNOT.
  - **Calibración:** lectura del target de FakeManilaV2.
  - **Métricas:** la profundidad, el tamaño y las compuertas de dos qubits de seis circuitos coinciden con depth(), size() y num_nonlocal_gates().
- **Simuladores:**
  - Son dieciocho; la lógica está en `src/utils/qse.js` (un simulador propio de vector de estado con compuertas con ángulo y mediciones intermedias).
  - Se prueban en `tests/module8.test.js` (28 pruebas) y en las pruebas de interacción.

## Revisión integral (2026-12-24)

- **Auditoría automática:**
  - 91 lecciones publicadas y ninguna pendiente;
  - 109 simuladores, todos usados en alguna lección;
  - todos los enlaces entre lecciones, términos del glosario, citas, prerrequisitos y lecciones relacionadas resuelven;
  - 170 términos y 187 referencias, sin claves duplicadas.
- **Cambios de interfaz:**
  - La página de inicio y la de simuladores se adaptan a la obra completa (sin la sección de previstos).
  - Las pruebas que buscaban lecciones pendientes comprueban ahora que la última lección está publicada.
- **Pruebas:** pasan las cuatro páginas de pruebas: unidades, interacción, ancho de 360 px y ejecución de los programas en Pyodide.


## Ampliación de la lección 8.2 (2026-12-27)

- Se amplía la sección de modelos de proceso: cascada, espiral, ICSM y ágil. La valoración de cada modelo para proyectos cuánticos es didáctica y propia del libro, y así se indica.
- **Referencias nuevas (total: 190):** Boehm (1988), DOI y metadatos en Crossref; Boehm et al. (2014), ISBN, autores e índice en los catálogos de la editorial; Royce (1970), fragmentos del texto y datos de publicación en línea.
