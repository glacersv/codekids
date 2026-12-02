/* =====================================================================
   CodeKids · engine.js
   Lógica pura del juego: nada de DOM aquí.
   Se puede probar con Node (tools/test-missions.js).

   Un "programa" es una lista de bloques:
     { id, type:'move' }
     { id, type:'left' }
     { id, type:'right' }
     { id, type:'ifwall' }            si hay pared adelante -> gira a la derecha
     { id, type:'repeat', times:n, do:[ ...bloques... ] }
     { id, type:'movewall' }          empuja la pared móvil de adelante
     { id, type:'bridgedown' }        baja el puente de adelante (deja pasar)
     { id, type:'bridgeup' }          sube el puente de adelante (bloquea)
     { id, type:'dooropen' }          abre la puerta de adelante
     { id, type:'doorclose' }         cierra la puerta de adelante

   Ejecutar un programa produce "frames": una foto del estado por cada
   paso. La interfaz sólo reproduce frames, así que la simulación es
   verificable y la animación nunca se desincroniza.
   ===================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CodeKids = root.CodeKids || {};
  root.CodeKids.Engine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Direcciones: 0 = norte (arriba), 1 = este, 2 = sur, 3 = oeste.
     Recorrido en sentido horario para que "derecha" sea +1. */
  var DIRS = [
    { x: 0, y: -1, name: 'norte' },
    { x: 1, y: 0, name: 'este' },
    { x: 0, y: 1, name: 'sur' },
    { x: -1, y: 0, name: 'oeste' }
  ];

  var START_DIRS = { north: 0, east: 1, south: 2, west: 3 };

  function key(x, y) { return x + ',' + y; }

  function cloneMap(map) {
    var copy = {};
    if (map) {
      for (var k in map) {
        if (Object.prototype.hasOwnProperty.call(map, k)) copy[k] = map[k];
      }
    }
    return copy;
  }

  function cloneObjects(objects) {
    var copy = {};
    if (objects) {
      for (var k in objects) {
        if (!Object.prototype.hasOwnProperty.call(objects, k)) continue;
        var obj = objects[k];
        copy[k] = {
          type: obj.type,
          x: obj.x,
          y: obj.y,
          down: !!obj.down,
          open: !!obj.open
        };
      }
    }
    return copy;
  }

  function cloneLevel(level) {
    var copy = {
      w: level.w,
      h: level.h,
      walls: cloneMap(level.walls),
      objects: cloneObjects(level.objects),
      stars: [],
      starAt: {},
      flag: level.flag ? { x: level.flag.x, y: level.flag.y } : null,
      start: { x: level.start.x, y: level.start.y, dir: level.start.dir },
      par: level.par,
      dynamic: !!level.dynamic
    };
    (level.stars || []).forEach(function (s) {
      var star = { x: s.x, y: s.y };
      copy.stars.push(star);
      copy.starAt[key(s.x, s.y)] = star;
    });
    return copy;
  }

  /* ------------------------------------------------------------------
     Niveles
     Caracteres: '#' pared · '.' piso · 'R' robot · '*' estrella · 'F' bandera
     Dinámicos: 'W' pared móvil · '~' puente arriba · '=' puente abajo
                'D' puerta cerrada · 'd' puerta abierta
     ------------------------------------------------------------------ */
  function parseLevel(mission) {
    var rows = mission.grid;
    var h = rows.length;
    var w = 0;
    for (var i = 0; i < h; i++) w = Math.max(w, rows[i].length);

    var level = {
      w: w,
      h: h,
      walls: {},
      objects: {},
      stars: [],
      starAt: {},
      flag: null,
      start: { x: 0, y: 0, dir: 1 },
      dynamic: false
    };

    for (var y = 0; y < h; y++) {
      var row = rows[y];
      for (var x = 0; x < w; x++) {
        var ch = row.charAt(x) || '.';
        if (ch === '#') {
          level.walls[key(x, y)] = true;
        } else if (ch === '*') {
          var s = { x: x, y: y };
          level.stars.push(s);
          level.starAt[key(x, y)] = s;
        } else if (ch === 'F') {
          level.flag = { x: x, y: y };
          if (ch === 'F') level.walls[key(x, y)] = level.walls[key(x, y)] || false;
        } else if (ch === 'R') {
          level.start = { x: x, y: y, dir: START_DIRS[mission.startDir] || 1 };
        } else if (ch === 'W') {
          level.objects[key(x, y)] = { type: 'wall', x: x, y: y, down: false, open: false };
          level.walls[key(x, y)] = true;
        } else if (ch === '~' || ch === '=') {
          var bridge = { type: 'bridge', x: x, y: y, down: ch === '=', open: false };
          level.objects[key(x, y)] = bridge;
          level.walls[key(x, y)] = !bridge.down;
        } else if (ch === 'D' || ch === 'd') {
          var door = { type: 'door', x: x, y: y, down: false, open: ch === 'd' };
          level.objects[key(x, y)] = door;
          level.walls[key(x, y)] = !door.open;
        }
      }
    }
    level.start.dir = START_DIRS[mission.startDir] || level.start.dir || 1;
    level.dynamic = Object.keys(level.objects).length > 0;

    /* Cuántos bloques se necesitan como mínimo según la solución de referencia. */
    level.par = mission.solution ? countBlocks(mission.solution) : null;
    return level;
  }

  function inside(level, x, y) {
    return x >= 0 && y >= 0 && x < level.w && y < level.h;
  }

  function isWall(level, x, y) {
    return !inside(level, x, y) || level.walls[key(x, y)] === true;
  }

  /* ------------------------------------------------------------------
     Programas
     ------------------------------------------------------------------ */
  function countBlocks(list) {
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      n += 1;
      if (list[i].type === 'repeat' || list[i].type === 'ifwall') n += countBlocks(list[i].do || []);
    }
    return n;
  }

  /* Aplana bucles a una lista de pasos ejecutables.
     Cada paso recuerda su ruta dentro del programa (para poder iluminar
     el bloque exacto que se está ejecutando en la interfaz). */
  function expand(program, maxSteps) {
    maxSteps = maxSteps || 400;
    var MAX_VISITS = 20000;   // evita congelar la pestaña con bucles vacíos anidados
    var MAX_DEPTH = 12;       // profundidad máxima de anidación
    var steps = [];
    var visits = 0;
    var tooLong = false;

    function walk(list, path, depth, conds) {
      if (tooLong) return;
      if (depth > MAX_DEPTH) { tooLong = true; return; }
      for (var i = 0; i < list.length; i++) {
        if (++visits > MAX_VISITS) { tooLong = true; return; }
        var b = list[i];
        var p = path.concat(i);
        if (b.type === 'repeat') {
          var times = Math.max(0, Math.min(20, Number(b.times) || 0));
          for (var k = 0; k < times; k++) {
            walk(b.do || [], p, depth + 1, conds);
            if (tooLong) return;
          }
        } else if (b.type === 'ifwall' && b.do && b.do.length) {
          var guard = 'if:' + p.join('.');
          steps.push({ type: 'ifwall', path: p, guard: guard, conds: conds.slice(), hasBody: true });
          walk(b.do, p, depth + 1, conds.concat(guard));
          if (tooLong) return;
          steps.push({ type: 'endif', path: p, guard: guard, conds: conds.slice() });
        } else {
          if (steps.length >= maxSteps) { tooLong = true; return; }
          steps.push({ type: b.type, path: p, conds: conds.slice() });
        }
      }
    }

    walk(program, [], 0, []);
    return { ok: !tooLong, steps: steps, visits: visits };
  }

  /* ------------------------------------------------------------------
     Ejecución
     ------------------------------------------------------------------ */
  function snapshot(level) {
    return {
      x: level.start.x,
      y: level.start.y,
      dir: level.start.dir,
      effect: 'start',
      path: null,
      index: -1,
      collect: [],
      facing: DIRS[level.start.dir].name,
      walls: cloneMap(level.walls),
      objects: cloneObjects(level.objects)
    };
  }

  function frame(st, effect, path, index, extra) {
    var f = {
      x: st.x,
      y: st.y,
      dir: st.dir,
      effect: effect,
      path: path || null,
      index: typeof index === 'number' ? index : -1,
      collect: [],
      facing: DIRS[st.dir].name
    };
    if (extra) for (var k in extra) f[k] = extra[k];
    return f;
  }

  function run(level, program, options) {
    options = options || {};
    var maxSteps = options.maxSteps || 400;
    var blocks = countBlocks(program);
    var stats = { blocks: blocks, steps: 0, loop: false, cond: false };

    /* El mundo se clona: ejecutar no debe cambiar el tablero que ve el alumno
       ni la ruta de referencia que se dibuja antes de escribir código. */
    var world = cloneLevel(level);
    var ex = expand(program, maxSteps);
    var first = snapshot(world);

    if (!ex.ok) {
      return {
        result: 'error',
        reason: 'too-long',
        frames: [first],
        stats: stats,
        remaining: world.stars.length,
        onFlag: false
      };
    }

    if (ex.steps.length === 0) {
      return {
        result: 'error',
        reason: 'empty',
        frames: [first],
        stats: stats,
        remaining: world.stars.length,
        onFlag: false
      };
    }

    var st = { x: world.start.x, y: world.start.y, dir: world.start.dir };
    var remaining = {};
    world.stars.forEach(function (s) { remaining[key(s.x, s.y)] = s; });
    var frames = [first];
    var result = 'incomplete';
    var hit = null;
    var active = {};   // condicionales activos por ruta

    /* Cada foto lleva el estado de paredes, puentes y puertas para que la
       animación pueda mostrar los cambios objeto por objeto. */
    function shot(effect, path, index, extra) {
      var f = frame(st, effect, path, index, extra);
      f.walls = cloneMap(world.walls);
      f.objects = cloneObjects(world.objects);
      return f;
    }

    function ahead() {
      var d = DIRS[st.dir];
      var x = st.x + d.x;
      var y = st.y + d.y;
      return { x: x, y: y, key: key(x, y) };
    }

    function freeForWall(x, y) {
      if (!inside(world, x, y)) return false;
      var k = key(x, y);
      if (k === key(st.x, st.y)) return false;
      if (world.walls[k] === true || world.objects[k]) return false;
      if (world.starAt[k]) return false;
      if (world.flag && world.flag.x === x && world.flag.y === y) return false;
      return true;
    }

    function moveWall(path, index) {
      var cell = ahead();
      var obj = world.objects[cell.key];
      if (!obj || obj.type !== 'wall') {
        frames.push(shot('think', path, index, { dynamic: 'wall-none' }));
        return;
      }
      var facing = DIRS[st.dir];
      var side = DIRS[(st.dir + 1) % 4];
      var tries = [
        { x: obj.x + side.x, y: obj.y + side.y, side: 'right' },
        { x: obj.x - side.x, y: obj.y - side.y, side: 'left' },
        { x: obj.x + facing.x, y: obj.y + facing.y, side: 'forward' }
      ];
      var to = null;
      for (var t = 0; t < tries.length; t++) {
        if (freeForWall(tries[t].x, tries[t].y)) { to = tries[t]; break; }
      }
      if (!to) {
        frames.push(shot('think', path, index, { dynamic: 'wall-stuck' }));
        return;
      }
      delete world.walls[cell.key];
      delete world.objects[cell.key];
      obj.x = to.x;
      obj.y = to.y;
      var nextKey = key(to.x, to.y);
      world.walls[nextKey] = true;
      world.objects[nextKey] = obj;
      frames.push(shot('wallmove', path, index, {
        dynamic: 'wall', from: cell.key, to: nextKey, side: to.side
      }));
    }

    function setBridge(down, path, index) {
      var cell = ahead();
      var obj = world.objects[cell.key];
      if (!obj || obj.type !== 'bridge') {
        frames.push(shot('think', path, index, { dynamic: 'bridge-none' }));
        return;
      }
      if (!!obj.down === !!down) {
        frames.push(shot('think', path, index, { dynamic: 'bridge-same' }));
        return;
      }
      obj.down = !!down;
      world.walls[cell.key] = !obj.down;
      frames.push(shot(down ? 'bridgedown' : 'bridgeup', path, index, {
        dynamic: 'bridge', at: cell.key, state: down ? 'down' : 'up'
      }));
    }

    function setDoor(open, path, index) {
      var cell = ahead();
      var obj = world.objects[cell.key];
      if (!obj || obj.type !== 'door') {
        frames.push(shot('think', path, index, { dynamic: 'door-none' }));
        return;
      }
      if (!!obj.open === !!open) {
        frames.push(shot('think', path, index, { dynamic: 'door-same' }));
        return;
      }
      obj.open = !!open;
      world.walls[cell.key] = !obj.open;
      frames.push(shot(open ? 'dooropen' : 'doorclose', path, index, {
        dynamic: 'door', at: cell.key, state: open ? 'open' : 'closed'
      }));
    }

    function blocked(conds) {
      for (var c = 0; c < conds.length; c++) {
        if (active[conds[c]] === false) return true;
      }
      return false;
    }

    stats.steps = ex.steps.length;

    outer:
    for (var i = 0; i < ex.steps.length; i++) {
      var step = ex.steps[i];
      var path = step.path;
      var conds = step.conds || [];

      if (step.type === 'endif') { active[step.guard] = null; continue; }
      if (path.length > 1) stats.loop = true;
      var skip = blocked(conds);
      if (skip && step.type !== 'ifwall') {
        frames.push(shot('think', path, i, { conditional: 'skip' }));
        continue;
      }

      switch (step.type) {
        case 'move': {
          var d = DIRS[st.dir];
          var nx = st.x + d.x;
          var ny = st.y + d.y;
          if (isWall(world, nx, ny)) {
            frames.push(shot('bump', path, i));
            result = 'bump';
            hit = { path: path, x: nx, y: ny };
            break outer;
          }
          st.x = nx; st.y = ny;
          var collected = [];
          var kk = key(nx, ny);
          if (remaining[kk]) {
            collected.push(kk);
            delete remaining[kk];
          }
          frames.push(shot('move', path, i, { collect: collected }));

          var left = Object.keys(remaining).length;
          if (world.flag && st.x === world.flag.x && st.y === world.flag.y && left === 0) {
            result = 'win';
            frames.push(shot('win', path, i));
            break outer;
          }
          break;
        }
        case 'left':
          st.dir = (st.dir + 3) % 4;
          frames.push(shot('turn', path, i));
          break;
        case 'right':
          st.dir = (st.dir + 1) % 4;
          frames.push(shot('turn', path, i));
          break;
        case 'movewall':
          moveWall(path, i);
          break;
        case 'bridgedown':
          setBridge(true, path, i);
          break;
        case 'bridgeup':
          setBridge(false, path, i);
          break;
        case 'dooropen':
          setDoor(true, path, i);
          break;
        case 'doorclose':
          setDoor(false, path, i);
          break;
        case 'ifwall': {
          stats.cond = true;
          var dd = DIRS[st.dir];
          var px = st.x + dd.x;
          var py = st.y + dd.y;
          var wall = isWall(world, px, py);
          if (step.hasBody) {
            active[step.guard] = wall;
            frames.push(shot('think', path, i, { conditional: wall ? 'wall' : 'clear' }));
          } else if (wall) {
            st.dir = (st.dir + 1) % 4;
            frames.push(shot('turn', path, i, { conditional: 'wall' }));
          } else {
            frames.push(shot('think', path, i, { conditional: 'clear' }));
          }
          break;
        }
        default:
          frames.push(shot('noop', path, i));
      }
    }

    var remainingCount = Object.keys(remaining).length;
    var onFlag = !!(world.flag && st.x === world.flag.x && st.y === world.flag.y);

    if (result === 'incomplete') {
      if (remainingCount > 0 && !onFlag) result = 'incomplete';
      else if (remainingCount > 0) result = 'incomplete';
      else result = 'incomplete';
    }

    return {
      result: result,          // 'win' | 'bump' | 'incomplete' | 'error'
      reason: result,          // alias legible
      frames: frames,
      stats: stats,
      remaining: remainingCount,
      onFlag: onFlag,
      hit: hit,
      final: {
        x: st.x, y: st.y, dir: st.dir,
        walls: cloneMap(world.walls),
        objects: cloneObjects(world.objects)
      }
    };
  }

  /* Estrellas de eficiencia: nunca quitan la estrella de "lo lograste". */
  function starsFor(level, blocks) {
    if (!level.par) return 3;
    if (blocks <= level.par) return 3;
    if (blocks <= Math.max(level.par + 3, Math.ceil(level.par * 1.6))) return 2;
    return 1;
  }

  return {
    DIRS: DIRS,
    START_DIRS: START_DIRS,
    key: key,
    parseLevel: parseLevel,
    cloneLevel: cloneLevel,
    inside: inside,
    isWall: isWall,
    countBlocks: countBlocks,
    expand: expand,
    run: run,
    starsFor: starsFor
  };
});
