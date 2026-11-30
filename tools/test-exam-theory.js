/* Pruebas de contenido de la evaluación interactiva de teoría.
   Uso: node tools/test-exam-theory.js */
'use strict';

var THEORY = require('../js/exam-theory.js');

var ok = 0;
var bad = 0;

function check(cond, msg) {
  if (cond) { ok += 1; return; }
  bad += 1;
  console.error('MAL: ' + msg);
}

var qs = THEORY.questions;
var TYPES = ['choice', 'multi', 'tf', 'drag'];

check(qs.length === 40, 'deben ser 40 preguntas');
check(new Set(qs.map(function (q) { return q.id; })).size === qs.length, 'los ids no se repiten');

TYPES.forEach(function (type) {
  var group = qs.filter(function (q) { return q.type === type; });
  check(group.length === 10, 'debe haber 10 preguntas de ' + type + ' (hay ' + group.length + ')');
  check(group.filter(function (q) { return q.kind === 'teoria'; }).length === 5,
    type + ': 5 preguntas de teoría');
  check(group.filter(function (q) { return q.kind === 'caso'; }).length === 5,
    type + ': 5 casos prácticos');
});

var withVisual = 0;
qs.forEach(function (q) {
  if (!q.visual) return;
  withVisual += 1;
  check(['map', 'code', 'dir'].indexOf(q.visual.kind) >= 0, q.id + ': tipo de apoyo visual válido');
  if (q.visual.kind === 'map') {
    check(Array.isArray(q.visual.rows) && q.visual.rows.length > 0, q.id + ': filas del mapa');
    q.visual.rows.forEach(function (row) {
      check(/^[R.F*#]+$/.test(row), q.id + ': símbolos válidos en el mapa');
    });
  } else if (q.visual.kind === 'code') {
    check(Array.isArray(q.visual.lines) && q.visual.lines.length > 0, q.id + ': líneas de código');
  } else {
    check(['norte', 'este', 'sur', 'oeste'].indexOf(q.visual.from) >= 0, q.id + ': dirección inicial de la brújula');
  }
});
check(withVisual >= 28, 'al menos 28 preguntas llevan apoyo visual (hay ' + withVisual + ')');

qs.forEach(function (q) {
  var tag = q.id;
  check(TYPES.indexOf(q.type) >= 0, tag + ': tipo válido');
  check(typeof q.prompt === 'string' && q.prompt.length > 10, tag + ': enunciado presente');
  check(typeof q.explain === 'string' && q.explain.length > 10, tag + ': explicación presente');
  check(q.kind === 'teoria' || q.kind === 'caso', tag + ': teoría o caso');
  check(typeof q.topic === 'string' && q.topic.length > 0, tag + ': tema presente');

  if (q.type === 'choice' || q.type === 'multi') {
    check(Array.isArray(q.options) && q.options.length >= 4, tag + ': al menos 4 opciones');
    check(new Set(q.options.map(function (o) { return o.id; })).size === q.options.length,
      tag + ': ids de opción únicos');
    q.options.forEach(function (o) {
      check(typeof o.text === 'string' && o.text.length > 0, tag + ': texto de opción');
    });
    var ids = q.options.map(function (o) { return o.id; });
    if (q.type === 'choice') {
      check(typeof q.answer === 'string' && ids.indexOf(q.answer) >= 0, tag + ': respuesta válida');
    } else {
      check(Array.isArray(q.answer) && q.answer.length >= 2, tag + ': al menos 2 respuestas correctas');
      check(new Set(q.answer).size === q.answer.length, tag + ': respuestas sin repetir');
      q.answer.forEach(function (a) { check(ids.indexOf(a) >= 0, tag + ': respuesta ' + a + ' existe'); });
      check(q.answer.length < q.options.length, tag + ': no todas las opciones son correctas');
    }
  } else if (q.type === 'tf') {
    check(typeof q.answer === 'boolean', tag + ': respuesta verdadero/falso');
  } else {
    check(Array.isArray(q.slots) && q.slots.length > 0, tag + ': casillas presentes');
    check(Array.isArray(q.bank) && q.bank.length > q.slots.length, tag + ': banco con distractores');
    check(new Set(q.slots.map(function (s) { return s.id; })).size === q.slots.length,
      tag + ': ids de casilla únicos');
    check(new Set(q.bank.map(function (b) { return b.id; })).size === q.bank.length,
      tag + ': ids de tarjeta únicos');
    var bankIds = q.bank.map(function (b) { return b.id; });
    q.bank.forEach(function (b) { check(typeof b.text === 'string' && b.text.length > 0, tag + ': texto de tarjeta'); });
    q.slots.forEach(function (s) {
      check(typeof s.label === 'string' && s.label.length > 0, tag + ': etiqueta de casilla');
      check(bankIds.indexOf(s.answer) >= 0, tag + ': la respuesta ' + s.answer + ' está en el banco');
      check(q.answer[s.id] === s.answer, tag + ': la clave coincide con la casilla ' + s.id);
    });
  }
});

console.log('RESULTADO: ' + ok + ' bien, ' + bad + ' mal');
process.exit(bad ? 1 : 0);
