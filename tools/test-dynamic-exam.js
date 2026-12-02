/* Pruebas de contenido de la evaluación «Laberinto dinámico».
   Uso: node tools/test-dynamic-exam.js */
'use strict';

var E = require('../js/engine.js');
var DYNAMIC = require('../js/dynamic-exam.js');

var ok = 0;
var bad = 0;

function check(cond, msg) {
  if (cond) { ok += 1; return; }
  bad += 1;
  console.error('MAL: ' + msg);
}

/* Parser mínimo del mismo Python-like que acepta app.js. */
function parseCode(text) {
  var lines = text.split('\n');

  function parseBlock(start, minIndent) {
    var list = [];
    var i = start;
    while (i < lines.length) {
      var raw = lines[i];
      var trimmed = raw.trim();
      if (!trimmed || trimmed.charAt(0) === '#') { i += 1; continue; }
      var indent = raw.search(/\S/);
      if (indent < minIndent) break;
      var clean = trimmed.toLowerCase();

      if (clean === 'chispa.avanzar()') {
        list.push({ type: 'move' });
        i += 1;
      } else if (clean === 'chispa.girar_izquierda()') {
        list.push({ type: 'left' });
        i += 1;
      } else if (clean === 'chispa.girar_derecha()') {
        list.push({ type: 'right' });
        i += 1;
      } else if (clean === 'chispa.mover_pared()') {
        list.push({ type: 'movewall' });
        i += 1;
      } else if (clean === 'chispa.bajar_puente()') {
        list.push({ type: 'bridgedown' });
        i += 1;
      } else if (clean === 'chispa.subir_puente()') {
        list.push({ type: 'bridgeup' });
        i += 1;
      } else if (clean === 'chispa.abrir_puerta()') {
        list.push({ type: 'dooropen' });
        i += 1;
      } else if (clean === 'chispa.cerrar_puerta()') {
        list.push({ type: 'doorclose' });
        i += 1;
      } else if (clean === 'if chispa.hay_pared():') {
        var innerIf = parseBlock(i + 1, indent + 1);
        list.push({ type: 'ifwall', do: innerIf.list });
        i = innerIf.next;
      } else {
        var loop = clean.match(/^for\s+.*\s+in\s+range\((\d+)\)\s*:?$/);
        if (!loop) throw new Error('línea ' + (i + 1) + ': ' + trimmed);
        var inner = parseBlock(i + 1, indent + 1);
        list.push({ type: 'repeat', times: parseInt(loop[1], 10), do: inner.list });
        i = inner.next;
      }
    }
    return { list: list, next: i };
  }

  return parseBlock(0, 0).list;
}

function effectsOf(result) {
  return result.frames.map(function (f) { return f.effect; });
}

check(DYNAMIC.exercises.length >= 4, 'debe haber al menos 4 ejercicios');
check(new Set(DYNAMIC.exercises.map(function (e) { return e.id; })).size === DYNAMIC.exercises.length,
  'los ids de los ejercicios no se repiten');

DYNAMIC.exercises.forEach(function (e) {
  var width = e.grid[0].length;
  e.grid.forEach(function (row, y) {
    check(row.length === width, e.id + ': la fila ' + (y + 1) + ' debe medir ' + width);
  });

  var joined = e.grid.join('');
  check(/^[.#R*F~=DdW]+$/.test(joined), e.id + ': símbolos de mapa no válidos');
  check((joined.match(/R/g) || []).length === 1, e.id + ': debe haber un solo inicio (R)');
  check((joined.match(/F/g) || []).length === 1, e.id + ': debe haber una sola meta (F)');
  check((joined.match(/\*/g) || []).length > 0, e.id + ': debe haber estrellas');

  check(DYNAMIC.codeOf(e.solution) === e.code, e.id + ': el código no coincide con la solución');
  check(Array.isArray(e.commands) && e.commands.indexOf('move') >= 0,
    e.id + ': la ayuda debe incluir la orden de avanzar');
  var effectCommands = {
    wallmove: 'movewall',
    bridgedown: 'bridgedown',
    bridgeup: 'bridgeup',
    dooropen: 'dooropen',
    doorclose: 'doorclose'
  };
  e.expect.forEach(function (effect) {
    check(e.commands.indexOf(effectCommands[effect]) >= 0,
      e.id + ': la ayuda debe explicar ' + effectCommands[effect]);
  });

  var blocks = null;
  try {
    blocks = parseCode(e.code);
    check(true, e.id + ': el código se puede digitar y parsear');
  } catch (err) {
    check(false, e.id + ': ' + err.message);
  }
  if (!blocks) return;

  check(JSON.stringify(blocks) === JSON.stringify(e.solution),
    e.id + ': el código escrito produce la solución de referencia');

  var level = E.parseLevel(e);
  check(!!level.dynamic, e.id + ': el nivel debe tener objetos dinámicos');
  check(Object.keys(level.objects || {}).length > 0, e.id + ': debe haber objetos en el mapa');

  var before = JSON.stringify(level.objects);
  var run = E.run(level, blocks, { maxSteps: 400 });
  check(run.result === 'win', e.id + ': la ruta de referencia debe llegar a la meta (' + run.result + ')');
  check(run.remaining === 0, e.id + ': deben recogerse todas las estrellas');
  check(JSON.stringify(level.objects) === before, e.id + ': ejecutar no debe cambiar el tablero inicial');
  check(run.frames.every(function (f) { return f.objects && f.walls; }),
    e.id + ': cada frame debe llevar el estado de objetos y paredes');

  var last = run.frames[run.frames.length - 1];
  check(last.x === level.flag.x && last.y === level.flag.y,
    e.id + ': Chispa debe terminar sobre la bandera');

  var effects = effectsOf(run);
  check(effects.indexOf('move') >= 0, e.id + ': la ruta debe tener movimientos');
  e.expect.forEach(function (effect) {
    check(effects.indexOf(effect) >= 0, e.id + ': debe ejecutar ' + effect);
  });

  check(!!run.final && !!run.final.objects, e.id + ': estado final de objetos disponible');
});

/* Comprobaciones concretas de cada mecanismo. */
var d1 = E.parseLevel(DYNAMIC.exercises[0]);
var d1run = E.run(d1, DYNAMIC.exercises[0].solution, { maxSteps: 400 });
check(!d1run.final.objects['3,3'], 'd1: la pared móvil sale de su casilla inicial');
check(d1run.final.objects['3,4'] && d1run.final.objects['3,4'].type === 'wall',
  'd1: la pared móvil se desplaza a la derecha de Chispa');
check(d1run.final.walls['3,3'] !== true, 'd1: la casilla liberada deja pasar');

var d2 = E.parseLevel(DYNAMIC.exercises[1]);
var d2run = E.run(d2, DYNAMIC.exercises[1].solution, { maxSteps: 400 });
check(d2run.final.objects['2,2'] && d2run.final.objects['2,2'].down === false,
  'd2: el puente termina subido');
check(d2run.final.walls['2,2'] === true, 'd2: el puente subido vuelve a bloquear');

var d3 = E.parseLevel(DYNAMIC.exercises[2]);
var d3run = E.run(d3, DYNAMIC.exercises[2].solution, { maxSteps: 400 });
check(d3run.final.objects['2,2'] && d3run.final.objects['2,2'].open === false,
  'd3: la puerta termina cerrada');
check(d3run.final.walls['2,2'] === true, 'd3: la puerta cerrada vuelve a bloquear');

var d4 = E.parseLevel(DYNAMIC.exercises[3]);
var d4run = E.run(d4, DYNAMIC.exercises[3].solution, { maxSteps: 400 });
check(d4run.final.objects['3,5'] && d4run.final.objects['3,5'].type === 'wall',
  'd4: la pared móvil se aparta');
check(d4run.final.objects['5,4'] && d4run.final.objects['5,4'].down === true,
  'd4: el puente queda bajado');
check(d4run.final.objects['7,4'] && d4run.final.objects['7,4'].open === true,
  'd4: la puerta queda abierta');

console.log('RESULTADO: ' + ok + ' bien, ' + bad + ' mal');
process.exit(bad ? 1 : 0);
