/* =====================================================================
   CodeKids · dynamic-exam.js
   Evaluación «Laberinto dinámico»: 4 ejercicios de código puro.
   El tablero tiene objetos que cambian durante la ejecución:
     W / ~ / D  → pared móvil, puente arriba y puerta cerrada.
   Cada ejercicio guarda su solución de referencia en bloques (la usa el
   motor y el test) y el código Python equivalente.
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CodeKids = root.CodeKids || {};
  root.CodeKids.DYNAMIC_EXAM = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function m() { return { type: 'move' }; }
  function l() { return { type: 'left' }; }
  function r() { return { type: 'right' }; }
  function ifw(doList) { return { type: 'ifwall', do: doList || [] }; }

  var exercises = [
    {
      id: 'd1',
      title: 'Ejercicio 1 · La pared que se aparta',
      concept: 'Pared móvil',
      goal: 'Chispa tiene una pared delante. Pregunta si hay pared y muévela para abrir el paso. Recoge la estrella y llega a la bandera.',
      startDir: 'east',
      grid: [
        '########',
        '#......#',
        '#......#',
        '#R.W*.F#',
        '#......#',
        '#......#',
        '#......#',
        '########'
      ],
      solution: [
        m(),
        ifw([{ type: 'movewall' }]),
        m(), m(), m(), m()
      ],
      expect: ['wallmove'],
      commands: ['move', 'left', 'right', 'movewall']
    },
    {
      id: 'd2',
      title: 'Ejercicio 2 · El puente que sube y baja',
      concept: 'Puente dinámico',
      goal: 'Baja el puente para cruzar, recoge la estrella, vuelve a subirlo y termina en la bandera.',
      startDir: 'east',
      grid: [
        '#######',
        '#.....#',
        '#R~*.F#',
        '#.....#',
        '#######'
      ],
      solution: [
        ifw([{ type: 'bridgedown' }]),
        m(), m(),
        l(), l(),
        { type: 'bridgeup' },
        l(), l(),
        m(), m()
      ],
      expect: ['bridgedown', 'bridgeup'],
      commands: ['move', 'left', 'right', 'bridgedown', 'bridgeup']
    },
    {
      id: 'd3',
      title: 'Ejercicio 3 · La puerta que se cierra',
      concept: 'Puerta dinámica',
      goal: 'Abre la puerta para entrar, recoge la estrella, cierra la puerta detrás de Chispa y llega a la bandera.',
      startDir: 'east',
      grid: [
        '#######',
        '#.....#',
        '#RD*.F#',
        '#.....#',
        '#######'
      ],
      solution: [
        ifw([{ type: 'dooropen' }]),
        m(), m(),
        l(), l(),
        { type: 'doorclose' },
        l(), l(),
        m(), m()
      ],
      expect: ['dooropen', 'doorclose'],
      commands: ['move', 'left', 'right', 'dooropen', 'doorclose']
    },
    {
      id: 'd4',
      title: 'Ejercicio 4 · El laberinto dinámico',
      concept: 'Los tres objetos',
      goal: 'Abre el camino completo: aparta la pared, baja el puente y abre la puerta. Recoge las dos estrellas y llega a la meta.',
      startDir: 'east',
      grid: [
        '###########',
        '#.........#',
        '#.........#',
        '#.........#',
        '#R.W*~*D.F#',
        '#.........#',
        '###########'
      ],
      solution: [
        m(),
        ifw([{ type: 'movewall' }]),
        m(), m(),
        ifw([{ type: 'bridgedown' }]),
        m(), m(),
        ifw([{ type: 'dooropen' }]),
        m(), m(), m()
      ],
      expect: ['wallmove', 'bridgedown', 'dooropen'],
      commands: ['move', 'left', 'right', 'movewall', 'bridgedown', 'bridgeup', 'dooropen', 'doorclose']
    }
  ];

  /* Convierte los bloques de referencia al código que escribe el alumno. */
  function codeOf(list, indent) {
    indent = indent || 0;
    var pad = new Array(indent * 4 + 1).join(' ');
    var out = '';
    (list || []).forEach(function (b) {
      if (b.type === 'repeat') {
        out += pad + 'for i in range(' + b.times + '):\n' + codeOf(b.do || [], indent + 1);
      } else if (b.type === 'ifwall') {
        out += pad + 'if chispa.hay_pared():\n';
        if (b.do && b.do.length) out += codeOf(b.do, indent + 1);
        else out += pad + '    chispa.girar_derecha()\n';
      } else if (b.type === 'move') {
        out += pad + 'chispa.avanzar()\n';
      } else if (b.type === 'left') {
        out += pad + 'chispa.girar_izquierda()\n';
      } else if (b.type === 'right') {
        out += pad + 'chispa.girar_derecha()\n';
      } else if (b.type === 'movewall') {
        out += pad + 'chispa.mover_pared()\n';
      } else if (b.type === 'bridgedown') {
        out += pad + 'chispa.bajar_puente()\n';
      } else if (b.type === 'bridgeup') {
        out += pad + 'chispa.subir_puente()\n';
      } else if (b.type === 'dooropen') {
        out += pad + 'chispa.abrir_puerta()\n';
      } else if (b.type === 'doorclose') {
        out += pad + 'chispa.cerrar_puerta()\n';
      }
    });
    return out;
  }

  exercises.forEach(function (e) { e.code = codeOf(e.solution); });

  return { exercises: exercises, codeOf: codeOf };
});
