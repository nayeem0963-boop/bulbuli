/**
 * Bulbuli's HTML Architect 3D — 3D viewport
 *
 * A floating grassy plot where Mochi, the Bulbuli mascot, lives. As the
 * player writes valid HTML, matching 3D objects pop into existence:
 *
 *   <html> + <body>      -> foundation grid lights up
 *   <h1>                 -> neon sign showing the heading text
 *   <p>                  -> wall plaque showing the paragraph text
 *   <img src="...">      -> picture frame on an easel (loads the image if it can)
 *   <ul> + <li>          -> shelving unit with one box per <li>
 *   <ol> + <li>          -> staircase with one step per <li>
 *   <a href>             -> glowing portal door labelled with the link text
 *   <div>                -> room partition with one window panel per <div>
 *   <table> <tr> <th> <td> -> tiled floor (heading tiles in teal), one tile per cell
 *   <header> <nav> <main> <footer> -> roof banner, pillars with one lamp per link, great hall, base slab
 *
 * Usage:
 *   const validation = validateHTML(code, level);
 *   <HTMLArchitectCanvas validation={validation} onObjectSpawn={(key) => playPop()} />
 *
 * Props:
 *   validation     result of validateHTML() (needs parsedTree, typedTags, brokenTags)
 *   height         CSS height of the viewport (default 480)
 *   onObjectSpawn  optional callback(key) when an object appears: 'FOUNDATION' | 'NEON_SIGN'
 *                  | 'WALL_PLAQUE' | 'PICTURE_FRAME' | 'SHELF' | 'SHELF_ITEM' | 'STAIRS' | 'PORTAL' | 'PARTITION'
 *                  | 'TILE_FLOOR' | 'ROOF_BANNER' | 'SIDE_PILLARS' | 'GREAT_HALL' | 'BASE_SLAB'
 *   className, style  passed to the wrapper div
 *
 * Only dependency: three (npm i three).
 */

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useLatest } from '../../shared/hooks/useLatest.js';

/* ================================================================== */
/* Validation result -> what should be in the scene                    */
/* ================================================================== */

const findAll = (node, tag, out = []) => {
  if (!node) return out;
  if (node.tag === tag) out.push(node);
  (node.children || []).forEach((c) => findAll(c, tag, out));
  return out;
};
const fullText = (node) =>
  [node.text || '', ...(node.children || []).map(fullText)].join(' ').replace(/\s+/g, ' ').trim();

function deriveSceneState(validation) {
  const typed = validation?.typedTags || {};
  const broken = new Set(validation?.brokenTags || []);
  const tree = validation?.parsedTree;
  const ok = (tag) => (typed[tag] || 0) > 0 && !broken.has(tag);

  const h1 = findAll(tree, 'h1')[0];
  const p = findAll(tree, 'p')[0];
  const img = findAll(tree, 'img').find((n) => (n.attributes?.src || '').trim());
  const liCount = findAll(tree, 'ul').reduce(
    (sum, ul) => sum + (ul.children || []).filter((c) => c.tag === 'li').length, 0,
  );

  const olCount = findAll(tree, 'ol').reduce(
    (sum, ol) => sum + (ol.children || []).filter((c) => c.tag === 'li').length, 0,
  );
  const link = findAll(tree, 'a').find((n) => (n.attributes?.href || '').trim());
  const divCount = findAll(tree, 'div').length;
  // The first table: one array per row, one entry per cell (true for a heading cell)
  const rows = findAll(findAll(tree, 'table')[0], 'tr').slice(0, 5)
    .map((tr) => (tr.children || []).filter((c) => c.tag === 'th' || c.tag === 'td').slice(0, 6).map((c) => c.tag === 'th'))
    .filter((row) => row.length > 0);

  return {
    foundation: ok('html') && ok('body'),
    sign: ok('h1') && h1 ? { text: fullText(h1) || 'HELLO!' } : null,
    plaque: ok('p') && p ? { text: fullText(p) || '...' } : null,
    frame: ok('img') && img ? { src: img.attributes.src.trim(), alt: img.attributes.alt || '' } : null,
    shelf: ok('ul') && ok('li') && liCount > 0 ? { count: Math.min(liCount, 12) } : null,
    stairs: ok('ol') && ok('li') && olCount > 0 ? { count: Math.min(olCount, 8) } : null,
    portal: ok('a') && link ? { label: fullText(link) || 'Link' } : null,
    partition: ok('div') && divCount > 0 ? { count: Math.min(divCount, 3) } : null,
    tiles: ok('table') && ok('tr') && rows.length > 0 ? { rows } : null,
    header: ok('header') ? {} : null,
    nav: ok('nav') ? { links: Math.min(findAll(findAll(tree, 'nav')[0], 'a').length, 6) } : null,
    main: ok('main') ? {} : null,
    footer: ok('footer') ? {} : null,
  };
}

const SCENE_NAMES = {
  sign: 'a neon sign', plaque: 'a wall plaque', frame: 'a picture frame', shelf: 'a bookshelf', stairs: 'a staircase',
  portal: 'a portal door', partition: 'a room partition', tiles: 'a tiled floor', header: 'a roof banner',
  nav: 'side pillars', main: 'a great hall', footer: 'a base slab',
};

/** Words for the 3D view, so a screen reader can say what has been built so far. */
function describeScene(state) {
  const built = Object.keys(SCENE_NAMES).filter((name) => state[name]).map((name) => SCENE_NAMES[name]);
  const base = "3D view of Bulbuli's building plot.";
  if (!built.length) return `${base} ${state.foundation ? 'The foundation is ready.' : 'Nothing is built yet.'}`;
  return `${base} Built so far: ${built.join(', ')}.`;
}

/* ================================================================== */
/* Small helpers                                                        */
/* ================================================================== */

const PALETTE = {
  grass: 0x7cc957,
  grassDark: 0x5aa83f,
  dirt: 0x8b5e3c,
  rock: 0x6f6a75,
  wood: 0xa0703f,
  woodDark: 0x6e4a2a,
  stone: 0xb9b3a8,
  brass: 0xd4a84a,
  neonPink: 0xff3ea5,
  neonCyan: 0x2ef2ff,
  glow: 0x5ff5ff,
};

const BOX_COLORS = [0xff6b6b, 0xffc145, 0x4ecdc4, 0x7b6cff, 0xff8fc7, 0x6bd16b];

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const std = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, flatShading: true, ...extra });

function mesh(geometry, material, { cast = true, receive = false } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        Object.values(m).forEach((v) => v && v.isTexture && v.dispose());
        m.dispose();
      });
    }
  });
}

// Eases with a little overshoot — the "pop".
const backOut = (x, s = 2.2) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
const easeIn = (x) => x * x * x;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

const POP_TIME = 0.7;
const SHRINK_TIME = 0.35;

/* ================================================================== */
/* Environment                                                          */
/* ================================================================== */

function makeSkyTexture() {
  return canvasTexture(16, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6ec3ff');
    g.addColorStop(0.55, '#bfe6ff');
    g.addColorStop(1, '#ffe2c4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeIsland() {
  const island = new THREE.Group();
  const rand = mulberry32(7);

  const grass = mesh(new THREE.BoxGeometry(12, 0.6, 12), std(PALETTE.grass), { cast: false, receive: true });
  island.add(grass);

  const dirt = mesh(new THREE.BoxGeometry(11.6, 1.2, 11.6), std(PALETTE.dirt), { receive: true });
  dirt.position.y = -0.9;
  island.add(dirt);

  // Rocky underside: a few downward cones
  const rockMat = std(PALETTE.rock);
  [[0, 0, 5.5, 5], [-3, 2, 2.6, 3.2], [3.2, -2.4, 2.8, 3.6], [2.5, 3, 2, 2.4], [-2.8, -3, 2.2, 2.8]]
    .forEach(([x, z, r, h]) => {
      const cone = mesh(new THREE.ConeGeometry(r, h, 6), rockMat);
      cone.rotation.x = Math.PI;
      cone.position.set(x, -1.5 - h / 2, z);
      island.add(cone);
    });

  // Grass tufts and flowers
  const tuftMat = std(PALETTE.grassDark);
  const flowerColors = [0xffffff, 0xffd84d, 0xff8fc7, 0xb48cff];
  for (let i = 0; i < 46; i += 1) {
    const x = (rand() - 0.5) * 11;
    const z = (rand() - 0.5) * 11;
    if (Math.abs(x) < 1.6 && z > 0.8 && z < 3.6) continue; // keep Bulbuli's spot clear
    if (rand() < 0.7) {
      const tuft = mesh(new THREE.ConeGeometry(0.12, 0.35 + rand() * 0.25, 4), tuftMat);
      tuft.position.set(x, 0.45, z);
      island.add(tuft);
    } else {
      const flower = mesh(new THREE.SphereGeometry(0.1, 6, 4), std(flowerColors[i % 4]));
      flower.position.set(x, 0.42, z);
      island.add(flower);
    }
  }

  // Foundation grid — faded in when <html> + <body> exist
  const gridMat = new THREE.LineBasicMaterial({ color: PALETTE.glow, transparent: true, opacity: 0, toneMapped: false });
  const gridPoints = [];
  for (let i = -6; i <= 6; i += 1) {
    gridPoints.push(-6, 0, i, 6, 0, i, i, 0, -6, i, 0, 6);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPoints, 3));
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.position.y = 0.31;
  island.add(grid);

  const edgeMat = new THREE.LineBasicMaterial({ color: PALETTE.glow, transparent: true, opacity: 0, toneMapped: false });
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(12.05, 0.62, 12.05)), edgeMat);
  island.add(edge);

  const glowLight = new THREE.PointLight(PALETTE.glow, 0, 14, 1.5);
  glowLight.position.set(0, 1.5, 0);
  island.add(glowLight);

  return { island, gridMat, edgeMat, glowLight };
}

function makeClouds(scene) {
  const rand = mulberry32(42);
  const mat = std(0xffffff, { roughness: 1 });
  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    const cloud = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let j = 0; j < puffs; j += 1) {
      const puff = mesh(new THREE.SphereGeometry(0.8 + rand() * 0.8, 7, 5), mat, { cast: false });
      puff.position.set(j * 1.1 - puffs * 0.5, rand() * 0.5, rand() * 0.8);
      cloud.add(puff);
    }
    cloud.position.set((rand() - 0.5) * 60, 5 + rand() * 9, -18 - rand() * 18);
    cloud.userData.speed = 0.3 + rand() * 0.5;
    scene.add(cloud);
    clouds.push(cloud);
  }
  return clouds;
}

function makeFireflies() {
  const count = 40;
  const rand = mulberry32(99);
  const positions = new Float32Array(count * 3);
  const seeds = [];
  for (let i = 0; i < count; i += 1) {
    seeds.push({ x: (rand() - 0.5) * 16, y: 1 + rand() * 6, z: (rand() - 0.5) * 16, p: rand() * Math.PI * 2 });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xfff6b0, size: 0.12, transparent: true, opacity: 0.8, toneMapped: false,
  }));
  points.userData.tick = (t) => {
    seeds.forEach((s, i) => {
      positions[i * 3] = s.x + Math.sin(t * 0.4 + s.p) * 0.6;
      positions[i * 3 + 1] = s.y + Math.sin(t * 0.7 + s.p * 2) * 0.4;
      positions[i * 3 + 2] = s.z + Math.cos(t * 0.5 + s.p) * 0.6;
    });
    geo.attributes.position.needsUpdate = true;
  };
  return points;
}

/* ================================================================== */
/* Bulbuli the mascot                                                   */
/* ================================================================== */

function makeBulbuli() {
  // Mochi, the Bulbuli mascot: a round coral bird with a mint face, rosy cheeks, a golden beak and a pastel scarf.
  const root = new THREE.Group();   // position / hop
  const body = new THREE.Group();   // breathing / turning
  const unit = new THREE.Group();   // model units -> plot units, feet on the ground
  unit.scale.setScalar(0.78);
  unit.position.y = 0.71;
  body.add(unit);
  root.add(body);

  const soft = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...extra });
  const ball = (radius, material, [sx, sy, sz], [x, y, z], parent = unit, cast = true) => {
    const m = mesh(new THREE.SphereGeometry(radius, 32, 24), material, { cast });
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const coral = soft(0xf58f7f);
  const wingColor = soft(0xef8878);
  const mint = soft(0xc9eee0);

  // Body, tummy, collar
  ball(0.78, coral, [0.79, 0.91, 0.62], [0, -0.17, 0]);
  ball(0.65, mint, [0.55, 0.57, 0.18], [0, -0.27, 0.49], unit, false);
  const collar = mesh(new THREE.TorusGeometry(0.54, 0.105, 14, 40), soft(0xf5d8e9));
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.025, 0.04);
  unit.add(collar);
  const tail = mesh(new THREE.BoxGeometry(0.19, 0.46, 0.11), soft(0xc9e8ec));
  tail.position.set(0.36, -0.15, 0.49);
  tail.rotation.z = -0.44;
  unit.add(tail);

  // Feet
  [-1, 1].forEach((side) => ball(1, soft(0xf3c15e), [0.19, 0.105, 0.24], [side * 0.27, -0.91, 0.13]));

  // Wings pivot at the shoulder
  const wings = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.66, 0.1, 0.04);
    pivot.userData.side = side;
    ball(1, wingColor, [0.25, 0.43, 0.34], [side * 0.07, -0.28, 0], pivot);
    unit.add(pivot);
    return pivot;
  });

  // Head: tilts and turns on its own
  const head = new THREE.Group();
  head.position.set(0, 0.56, 0.015);
  unit.add(head);
  ball(0.78, coral, [0.82, 0.75, 0.65], [0, 0, 0], head);
  ball(0.68, soft(0xb8e8d7), [0.68, 0.47, 0.2], [0, -0.13, 0.445], head, false);
  [-1, 1].forEach((side) => {
    const cheek = ball(1, soft(0xff9fb0, { transparent: true, opacity: 0.7 }), [0.13, 0.075, 0.04], [side * 0.47, -0.14, 0.545], head, false);
    cheek.rotation.y = side * 0.5;
  });
  [0, -0.14, 0.14].forEach((x, i) => {
    const feather = mesh(new THREE.CapsuleGeometry(0.105, 0.19, 5, 10), soft(i === 0 ? 0xffac91 : 0xf79b87));
    feather.position.set(x, 0.75 + (i === 0 ? 0.04 : 0), 0.005);
    feather.rotation.z = (i === 0 ? 0 : i === 1 ? 0.28 : -0.28);
    head.add(feather);
  });

  // Eyes with catchlights (blink by squashing the group)
  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Group();
    eye.position.set(side * 0.27, 0.02, 0.595);
    ball(1, new THREE.MeshStandardMaterial({ color: 0x263343, roughness: 0.3 }), [0.112, 0.145, 0.075], [0, 0, 0], eye, false);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfffdf5 }));
    shine.position.set(-0.033, 0.055, 0.064);
    eye.add(shine);
    head.add(eye);
    return eye;
  });

  // Beak
  const beak = mesh(new THREE.ConeGeometry(0.13, 0.22, 5), soft(0xf4bf52, { roughness: 0.7 }), { cast: false });
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.22, 0.7);
  head.add(beak);

  root.position.set(0, 0.3, 2.2);

  const state = { celebrateStart: -10, lookAt: null, nextBlink: 2 };

  return {
    root,
    celebrate(t, target) {
      state.celebrateStart = t;
      state.lookAt = target ? target.clone() : null;
    },
    tick(t) {
      const since = t - state.celebrateStart;
      const celebrating = since < 1.6;

      // Breathing
      const breathe = Math.sin(t * 2.2) * 0.018;
      body.scale.set(1 + breathe, 1 - breathe * 0.65, 1 + breathe);

      // Hops while celebrating
      root.position.y = 0.3 + (celebrating ? Math.abs(Math.sin(since * 9)) * 0.5 * (1 - since / 1.6) : 0);

      // Wings: gentle idle, quick flap when celebrating
      wings.forEach((w) => {
        const flap = celebrating ? Math.sin(since * 30) * 0.9 : Math.sin(t * 1.6) * 0.05;
        w.rotation.z = w.userData.side * -(0.18 + Math.abs(flap));
      });

      // Faces the camera; when something new appears she turns partway toward it, otherwise glances around
      const bodyYaw = celebrating && state.lookAt
        ? Math.atan2(state.lookAt.x - root.position.x, state.lookAt.z - root.position.z) * 0.5
        : 0;
      const headYaw = celebrating ? 0 : Math.sin(t * 0.5) * 0.45;
      body.rotation.y += (bodyYaw - body.rotation.y) * 0.08;
      head.rotation.y += (headYaw - head.rotation.y) * 0.06;
      head.rotation.z = Math.sin(t * 0.9) * 0.06;

      // Blink
      if (t > state.nextBlink) {
        const b = (t - state.nextBlink) / 0.15;
        const s = b < 1 ? Math.abs(1 - 2 * b) : 1;
        eyes.forEach((e) => { e.scale.y = Math.max(0.1, s); });
        if (b >= 1) state.nextBlink = t + 2 + Math.random() * 3;
      }
    },
  };
}

/* ================================================================== */
/* Spawnable objects                                                    */
/* ================================================================== */

function drawNeon(ctx, w, h, text) {
  ctx.clearRect(0, 0, w, h);
  const label = text.length > 28 ? `${text.slice(0, 27)}…` : text;
  let size = 150;
  ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  while (ctx.measureText(label).width > w * 0.88 && size > 40) {
    size -= 6;
    ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff3ea5';
  for (const blur of [40, 20, 8]) {
    ctx.shadowBlur = blur;
    ctx.fillStyle = '#ff7cc4';
    ctx.fillText(label, w / 2, h / 2);
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3fa';
  ctx.fillText(label, w / 2, h / 2);
}

function makeNeonSign(data) {
  const group = new THREE.Group();
  const postMat = std(0x3a3a46, { metalness: 0.4, roughness: 0.5 });
  [-2.3, 2.3].forEach((x) => {
    const post = mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.4, 8), postMat);
    post.position.set(x, 1.7, 0);
    group.add(post);
  });

  const board = mesh(new THREE.BoxGeometry(5.2, 1.7, 0.2), std(0x1b1530, { roughness: 0.4 }));
  board.position.y = 2.6;
  group.add(board);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  drawNeon(ctx, canvas.width, canvas.height, data.text);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), faceMat);
  face.position.set(0, 2.6, 0.11);
  group.add(face);

  // Neon tube border
  const tubeMat = new THREE.MeshBasicMaterial({ color: PALETTE.neonCyan, toneMapped: false });
  [[0, 3.42, 5.2, 0.07], [0, 1.78, 5.2, 0.07], [-2.58, 2.6, 0.07, 1.7], [2.58, 2.6, 0.07, 1.7]]
    .forEach(([x, y, w, hgt]) => {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 0.07), tubeMat);
      tube.position.set(x, y, 0.14);
      group.add(tube);
    });

  const light = new THREE.PointLight(PALETTE.neonPink, 6, 9, 1.8);
  light.position.set(0, 2.6, 1);
  group.add(light);

  let currentText = data.text;
  return {
    group,
    anchor: new THREE.Vector3(0, 2.6, 0),
    update(next) {
      if (next.text !== currentText) {
        currentText = next.text;
        drawNeon(ctx, canvas.width, canvas.height, currentText);
        tex.needsUpdate = true;
      }
    },
    tick(t, age) {
      // Flicker on while warming up, then a gentle hum
      const warming = age < 1.1;
      const on = warming ? (Math.sin(age * 55) + Math.sin(age * 23) > -0.2 ? 1 : 0.15) : 1;
      const hum = 0.92 + Math.sin(t * 7) * 0.04 + Math.sin(t * 13.3) * 0.04;
      faceMat.opacity = on * hum;
      tubeMat.color.setHex(PALETTE.neonCyan).multiplyScalar(on * hum);
      light.intensity = 6 * on * hum;
    },
  };
}

function drawPlaque(ctx, w, h, text) {
  ctx.fillStyle = '#f6ecd2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.fillStyle = '#3a2a1a';
  ctx.font = '600 38px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapLines(ctx, text, w - 90, 6);
  const lh = 48;
  const startY = h / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((line, i) => ctx.fillText(line, w / 2, startY + i * lh));
}

function makeWallPlaque(data) {
  const group = new THREE.Group();

  // A short stone wall to hang the plaque on
  const wall = mesh(new THREE.BoxGeometry(3, 2.4, 0.45), std(PALETTE.stone), { receive: true });
  wall.position.y = 1.2;
  group.add(wall);
  const cap = mesh(new THREE.BoxGeometry(3.2, 0.2, 0.6), std(0x9c968c));
  cap.position.y = 2.5;
  group.add(cap);

  const backing = mesh(new THREE.BoxGeometry(2.3, 1.55, 0.08), std(PALETTE.brass, { metalness: 0.7, roughness: 0.35 }));
  backing.position.set(0, 1.3, 0.27);
  group.add(backing);

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  drawPlaque(ctx, canvas.width, canvas.height, data.text);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.38), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  face.position.set(0, 1.3, 0.315);
  group.add(face);

  const screwMat = std(0x8a6a2a, { metalness: 0.8, roughness: 0.3 });
  [[-1.05, 1.98], [1.05, 1.98], [-1.05, 0.62], [1.05, 0.62]].forEach(([x, y]) => {
    const screw = mesh(new THREE.SphereGeometry(0.05, 6, 4), screwMat, { cast: false });
    screw.position.set(x, y, 0.33);
    group.add(screw);
  });

  let currentText = data.text;
  return {
    group,
    anchor: new THREE.Vector3(0, 1.3, 0),
    update(next) {
      if (next.text !== currentText) {
        currentText = next.text;
        drawPlaque(ctx, canvas.width, canvas.height, currentText);
        tex.needsUpdate = true;
      }
    },
  };
}

function drawPlaceholderPainting(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#7ec8ff');
  sky.addColorStop(1, '#ffe0b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.3, h * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5fa85a';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.25, h * 0.45, w * 0.55, h * 0.8);
  ctx.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.fill();
  ctx.fillStyle = '#3f8a45';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.5, h * 0.7, w, h);
  ctx.fill();
}

function makePictureFrame(data) {
  const group = new THREE.Group();
  const woodMat = std(PALETTE.woodDark);

  // Easel
  const legGeo = new THREE.BoxGeometry(0.12, 3.4, 0.12);
  [-0.9, 0.9].forEach((x) => {
    const leg = mesh(legGeo, woodMat);
    leg.position.set(x * 0.85, 1.6, 0);
    leg.rotation.z = x > 0 ? -0.12 : 0.12;
    leg.rotation.x = -0.12;
    group.add(leg);
  });
  const backLeg = mesh(legGeo, woodMat);
  backLeg.position.set(0, 1.5, -0.6);
  backLeg.rotation.x = 0.35;
  group.add(backLeg);
  const ledge = mesh(new THREE.BoxGeometry(2.2, 0.1, 0.3), woodMat);
  ledge.position.set(0, 1.05, 0.12);
  group.add(ledge);

  // Frame
  const frame = new THREE.Group();
  frame.position.set(0, 2.05, 0.16);
  frame.rotation.x = -0.12;
  group.add(frame);

  const W = 2.2;
  const H = 1.7;
  const gold = std(PALETTE.brass, { metalness: 0.75, roughness: 0.3 });
  [[0, H / 2, W + 0.24, 0.16], [0, -H / 2, W + 0.24, 0.16], [-W / 2, 0, 0.16, H], [W / 2, 0, 0.16, H]]
    .forEach(([x, y, w, h]) => {
      const bar = mesh(new THREE.BoxGeometry(w, h, 0.14), gold);
      bar.position.set(x, y, 0);
      frame.add(bar);
    });

  const placeholder = canvasTexture(512, 400, drawPlaceholderPainting);
  const pictureMat = new THREE.MeshStandardMaterial({ map: placeholder, roughness: 0.6 });
  const picture = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04), pictureMat);
  picture.position.z = 0.02;
  frame.add(picture);

  let currentSrc = null;
  let loadToken = 0;
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const load = (src) => {
    currentSrc = src;
    const token = ++loadToken;
    loader.load(
      src,
      (tex) => {
        if (token !== loadToken) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        // "cover" crop so any aspect ratio fills the frame
        const imgAspect = tex.image.width / tex.image.height;
        const frameAspect = W / H;
        if (imgAspect > frameAspect) {
          tex.repeat.set(frameAspect / imgAspect, 1);
          tex.offset.set((1 - tex.repeat.x) / 2, 0);
        } else {
          tex.repeat.set(1, imgAspect / frameAspect);
          tex.offset.set(0, (1 - tex.repeat.y) / 2);
        }
        if (pictureMat.map !== placeholder) pictureMat.map.dispose();
        pictureMat.map = tex;
        pictureMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Image couldn't load (bad path, CORS…): keep the painted placeholder
        if (token !== loadToken) return;
        if (pictureMat.map !== placeholder) pictureMat.map.dispose();
        pictureMat.map = placeholder;
        pictureMat.needsUpdate = true;
      },
    );
  };
  load(data.src);

  return {
    group,
    anchor: new THREE.Vector3(0, 2, 0),
    update(next) {
      if (next.src !== currentSrc) load(next.src);
    },
    dispose() {
      loadToken += 1;
      placeholder.dispose();
    },
  };
}

function makeShelf(data, onBoxSpawn) {
  const group = new THREE.Group();
  const wood = std(PALETTE.wood);
  const woodDark = std(PALETTE.woodDark);

  const W = 3;
  const D = 0.8;
  const SHELF_Y = [0.35, 1.25, 2.15];

  [-W / 2, W / 2].forEach((x) => {
    const side = mesh(new THREE.BoxGeometry(0.12, 2.9, D), woodDark);
    side.position.set(x, 1.45, 0);
    group.add(side);
  });
  const back = mesh(new THREE.BoxGeometry(W, 2.9, 0.06), wood, { receive: true });
  back.position.set(0, 1.45, -D / 2 + 0.03);
  group.add(back);
  [...SHELF_Y.map((y) => y - 0.05), 2.9].forEach((y) => {
    const board = mesh(new THREE.BoxGeometry(W + 0.12, 0.1, D), woodDark, { receive: true });
    board.position.set(0, y, 0);
    group.add(board);
  });

  const SLOTS_PER_SHELF = 4;
  const slotX = (i) => -W / 2 + 0.42 + (i % SLOTS_PER_SHELF) * ((W - 0.84) / (SLOTS_PER_SHELF - 1));
  const rand = mulberry32(3);
  const slotSize = Array.from({ length: 12 }, () => 0.45 + rand() * 0.2);

  const boxes = []; // { mesh, born, dying, diedAt }

  const addBox = (i, born) => {
    const s = slotSize[i];
    const box = mesh(new THREE.BoxGeometry(s, s, s), std(BOX_COLORS[i % BOX_COLORS.length], { roughness: 0.55 }));
    // Little ribbon so they read as "items"
    const ribbon = mesh(new THREE.BoxGeometry(s * 1.02, s * 0.15, s * 1.02), std(0xffffff), { cast: false });
    box.add(ribbon);
    box.position.set(slotX(i), SHELF_Y[Math.floor(i / SLOTS_PER_SHELF)] + s / 2, 0.05);
    box.rotation.y = (rand() - 0.5) * 0.3;
    box.scale.setScalar(0.001);
    group.add(box);
    boxes.push({ mesh: box, born, dying: false });
  };

  let count = 0;
  let pendingCount = data.count;

  const setCount = (next, t) => {
    const alive = boxes.filter((b) => !b.dying);
    if (next > alive.length) {
      for (let i = alive.length; i < next; i += 1) {
        addBox(i, t + (i - alive.length) * 0.12); // stagger each new box
        onBoxSpawn?.();
      }
    } else if (next < alive.length) {
      alive.slice(next).forEach((b) => { b.dying = true; b.diedAt = t; });
    }
    count = next;
  };

  return {
    group,
    anchor: new THREE.Vector3(0, 1.4, 0),
    update(next) { pendingCount = next.count; },
    tick(t) {
      if (pendingCount !== count) setCount(pendingCount, t);
      for (let i = boxes.length - 1; i >= 0; i -= 1) {
        const b = boxes[i];
        if (b.dying) {
          const k = clamp01((t - b.diedAt) / SHRINK_TIME);
          b.mesh.scale.setScalar(Math.max(0.001, 1 - easeIn(k)));
          if (k >= 1) {
            group.remove(b.mesh);
            disposeObject(b.mesh);
            boxes.splice(i, 1);
          }
        } else {
          const k = clamp01((t - b.born) / 0.55);
          b.mesh.scale.setScalar(Math.max(0.001, backOut(k, 2.6)));
        }
      }
    },
    // First boxes wait until the shelf itself has popped in
    init(t) { setCount(pendingCount, t + 0.35); },
  };
}

function makeSparkleBurst(position, color) {
  const count = 36;
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = position.x;
    positions[i * 3 + 1] = position.y;
    positions[i * 3 + 2] = position.z;
    const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5)
      .normalize().multiplyScalar(2 + Math.random() * 3);
    velocities.push(dir);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.18, transparent: true, toneMapped: false, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  points.userData.age = 0;
  points.userData.tick = (dt) => {
    points.userData.age += dt;
    for (let i = 0; i < count; i += 1) {
      velocities[i].y -= 6 * dt;
      positions[i * 3] += velocities[i].x * dt;
      positions[i * 3 + 1] += velocities[i].y * dt;
      positions[i * 3 + 2] += velocities[i].z * dt;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = Math.max(0, 1 - points.userData.age / 1.1);
    return points.userData.age < 1.1;
  };
  return points;
}

/* ================================================================== */
/* Level 4-6 builds: staircase, portal door, rooms, tiled floor, layout */
/* ================================================================== */

// A set of pieces that pop in one by one when the code adds them and shrink away when it removes them.
// `list` is an array of { key, ...data }; `build(entry)` makes one piece (already positioned inside `holder`).
function makeGrowing(holder, build, onSpawn) {
  const pieces = new Map(); // key -> { mesh, born, dying, diedAt }
  let pending = [];
  let dirty = true;
  let clock = 0;
  return {
    set(list) { pending = list; dirty = true; },
    tick(t) {
      clock = t;
      if (dirty) {
        dirty = false;
        const keys = new Set(pending.map((e) => e.key));
        let order = 0;
        pending.forEach((entry) => {
          const piece = pieces.get(entry.key);
          if (piece && !piece.dying) return;
          if (piece) { holder.remove(piece.mesh); disposeObject(piece.mesh); }
          const mesh3d = build(entry);
          mesh3d.scale.setScalar(0.001);
          holder.add(mesh3d);
          pieces.set(entry.key, { mesh: mesh3d, born: clock + 0.3 + order * 0.1, dying: false });
          order += 1;
          onSpawn?.();
        });
        pieces.forEach((piece, key) => {
          if (!keys.has(key) && !piece.dying) { piece.dying = true; piece.diedAt = clock; }
        });
      }
      pieces.forEach((piece, key) => {
        if (piece.dying) {
          const k = clamp01((t - piece.diedAt) / SHRINK_TIME);
          piece.mesh.scale.setScalar(Math.max(0.001, 1 - easeIn(k)));
          if (k >= 1) { holder.remove(piece.mesh); disposeObject(piece.mesh); pieces.delete(key); }
        } else {
          piece.mesh.scale.setScalar(Math.max(0.001, backOut(clamp01((t - piece.born) / 0.5), 2.4)));
        }
      });
    },
  };
}

const lerpTo = (obj, axis, target, dt = 0.12) => { obj.position[axis] += (target - obj.position[axis]) * dt; };

// <ol> -> a staircase with one step for each <li>
function makeStairs(data, onSpawn) {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  group.add(holder);
  const growing = makeGrowing(holder, ({ i }) => {
    const h = 0.34 * (i + 1);
    const step = mesh(new THREE.BoxGeometry(1.7, h, 0.46), std(BOX_COLORS[i % BOX_COLORS.length], { roughness: 0.6 }), { receive: true });
    step.position.set(0, h / 2, -i * 0.46);
    return step;
  }, onSpawn);
  const list = (n) => Array.from({ length: n }, (_, i) => ({ key: `s${i}`, i }));
  growing.set(list(data.count));
  return {
    group,
    anchor: new THREE.Vector3(0, 1, -1),
    update(next) { growing.set(list(next.count)); },
    tick: growing.tick,
  };
}

// <a href> -> a glowing portal door with the link's words above it
function makePortal(data) {
  const group = new THREE.Group();
  const stone = std(PALETTE.stone);
  [-1, 1].forEach((side) => {
    const post = mesh(new THREE.BoxGeometry(0.32, 2.7, 0.4), stone);
    post.position.set(side * 0.95, 1.35, 0);
    group.add(post);
  });
  const beam = mesh(new THREE.BoxGeometry(2.4, 0.34, 0.46), std(PALETTE.brass, { metalness: 0.3 }));
  beam.position.set(0, 2.85, 0);
  group.add(beam);

  const swirl = canvasTexture(256, 384, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h / 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#7ff5ff');
    g.addColorStop(0.75, '#7b6cff');
    g.addColorStop(1, '#3a1d8c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const doorMat = new THREE.MeshBasicMaterial({ map: swirl, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.5), doorMat);
  door.position.set(0, 1.4, 0);
  group.add(door);
  const ring = mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: PALETTE.glow, toneMapped: false }), { cast: false });
  ring.position.set(0, 1.4, 0.02);
  ring.scale.y = 1.7;
  group.add(ring);

  let label = data.label;
  const makeLabel = () => canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1c1b33';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7ff5ff';
    ctx.font = '700 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const [line] = wrapLines(ctx, label, w - 40, 1);
    ctx.fillText(line || 'Link', w / 2, h / 2);
  });
  const plate = mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: makeLabel(), toneMapped: false }), { cast: false });
  plate.position.set(0, 3.35, 0.05);
  group.add(plate);

  return {
    group,
    anchor: new THREE.Vector3(0, 1.5, 0),
    update(next) {
      if (next.label === label) return;
      label = next.label;
      plate.material.map.dispose();
      plate.material.map = makeLabel();
      plate.material.needsUpdate = true;
    },
    tick(t) {
      ring.rotation.z = t * 1.2;
      doorMat.opacity = 0.75 + Math.sin(t * 2.4) * 0.12;
    },
  };
}

// <div> -> a room partition with one window panel for each <div>
function makePartition(data, onSpawn) {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  group.add(holder);
  const colors = [0xffd9a8, 0xbfe8ff, 0xd9c8ff];
  const growing = makeGrowing(holder, ({ i }) => {
    const panel = new THREE.Group();
    const wall = mesh(new THREE.BoxGeometry(1.6, 1.9, 0.14), std(colors[i % colors.length]), { receive: true });
    wall.position.y = 0.95;
    panel.add(wall);
    const glass = mesh(new THREE.BoxGeometry(0.8, 0.8, 0.04), std(0xcdf3ff, { roughness: 0.2, transparent: true, opacity: 0.7, emissive: 0x6fd6ff, emissiveIntensity: 0.4 }), { cast: false });
    glass.position.set(0, 1.15, 0.09);
    panel.add(glass);
    [[0, 0.04], [0.04, 0]].forEach(([w, h], k) => {
      const bar = mesh(new THREE.BoxGeometry(k ? 0.05 : 0.9, k ? 0.9 : 0.05, 0.06), std(PALETTE.woodDark), { cast: false });
      bar.position.set(0, 1.15, 0.1 + w + h);
      panel.add(bar);
    });
    panel.position.x = i * 1.72;
    return panel;
  }, onSpawn);
  let count = data.count;
  const list = (n) => Array.from({ length: n }, (_, i) => ({ key: `r${i}`, i }));
  growing.set(list(count));
  return {
    group,
    anchor: new THREE.Vector3(0, 1, 0),
    update(next) { count = next.count; growing.set(list(count)); },
    tick(t) { growing.tick(t); lerpTo(holder, 'x', -((count - 1) * 1.72) / 2); },
  };
}

// <table> -> a tiled floor: heading tiles in the first row, one tile for every <th>/<td>
function makeTileFloor(data, onSpawn) {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  group.add(holder);
  const TILE = 1.05;
  const growing = makeGrowing(holder, ({ r, c, head }) => {
    const color = head ? 0x4ecdc4 : (r + c) % 2 ? 0xf3e6c4 : 0xe3cf9c;
    const tile = mesh(new THREE.BoxGeometry(TILE - 0.08, 0.16, TILE - 0.08), std(color, { roughness: 0.5 }), { receive: true });
    tile.position.set(c * TILE, 0.08, r * TILE);
    return tile;
  }, onSpawn);
  let dims = { rows: data.rows.length, cols: Math.max(...data.rows.map((row) => row.length), 1) };
  const toList = (rows) => rows.flatMap((row, r) => row.map((head, c) => ({ key: `${r},${c},${head}`, r, c, head })));
  growing.set(toList(data.rows));
  return {
    group,
    anchor: new THREE.Vector3(0, 0.3, 0),
    update(next) {
      dims = { rows: next.rows.length, cols: Math.max(...next.rows.map((row) => row.length), 1) };
      growing.set(toList(next.rows));
    },
    tick(t) {
      growing.tick(t);
      lerpTo(holder, 'x', -((dims.cols - 1) * TILE) / 2);
      lerpTo(holder, 'z', -((dims.rows - 1) * TILE) / 2);
    },
  };
}

// <header> -> a banner roof held up by two posts
function makeRoofBanner() {
  const group = new THREE.Group();
  [-1, 1].forEach((side) => {
    const post = mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.2, 10), std(PALETTE.woodDark));
    post.position.set(side * 3.1, 1.6, 0);
    group.add(post);
  });
  const roof = mesh(new THREE.BoxGeometry(7.2, 0.3, 1.1), std(0xe0504f, { roughness: 0.55 }));
  roof.position.set(0, 3.3, 0);
  group.add(roof);
  const trim = mesh(new THREE.BoxGeometry(7.4, 0.1, 1.2), std(PALETTE.brass, { metalness: 0.3 }), { cast: false });
  trim.position.set(0, 3.12, 0);
  group.add(trim);
  return { group, anchor: new THREE.Vector3(0, 3, 0) };
}

// <nav> -> two pillars with a string of lamps, one for each link
function makePillars(data, onSpawn) {
  const group = new THREE.Group();
  [-1, 1].forEach((side) => {
    const pillar = mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.4, 12), std(PALETTE.stone));
    pillar.position.set(side * 3.4, 1.2, 0);
    group.add(pillar);
    const cap = mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), std(PALETTE.brass, { metalness: 0.3 }));
    cap.position.set(side * 3.4, 2.45, 0);
    group.add(cap);
  });
  const holder = new THREE.Group();
  group.add(holder);
  const growing = makeGrowing(holder, ({ i, n }) => {
    const x = n === 1 ? 0 : -3.4 + (6.8 * i) / (n - 1);
    const y = 2.35 - Math.sin((Math.PI * (n === 1 ? 0.5 : i / (n - 1)))) * 0.55;
    const lamp = mesh(new THREE.SphereGeometry(0.2, 14, 12), new THREE.MeshStandardMaterial({ color: BOX_COLORS[i % BOX_COLORS.length], emissive: BOX_COLORS[i % BOX_COLORS.length], emissiveIntensity: 0.9 }), { cast: false });
    lamp.position.set(x, y, 0);
    return lamp;
  }, onSpawn);
  const list = (n) => Array.from({ length: n }, (_, i) => ({ key: `l${n}-${i}`, i, n }));
  growing.set(list(data.links));
  return {
    group,
    anchor: new THREE.Vector3(0, 1.5, 0),
    update(next) { growing.set(list(next.links)); },
    tick: growing.tick,
  };
}

// <main> -> the great hall: a raised stage with a rug
function makeGreatHall() {
  const group = new THREE.Group();
  const stage = mesh(new THREE.BoxGeometry(4.6, 0.3, 2.8), std(PALETTE.stone), { receive: true });
  stage.position.y = 0.15;
  group.add(stage);
  const rug = mesh(new THREE.BoxGeometry(3.8, 0.04, 2.0), std(0xd94f6b, { roughness: 0.9 }), { cast: false, receive: true });
  rug.position.y = 0.32;
  group.add(rug);
  [[-2.1, -1.2], [2.1, -1.2], [-2.1, 1.2], [2.1, 1.2]].forEach(([x, z]) => {
    const post = mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.1, 10), std(PALETTE.brass, { metalness: 0.3 }));
    post.position.set(x, 0.85, z);
    group.add(post);
  });
  return { group, anchor: new THREE.Vector3(0, 0.6, 0) };
}

// <footer> -> a base slab with little lamps along the front
function makeBaseSlab() {
  const group = new THREE.Group();
  const slab = mesh(new THREE.BoxGeometry(6.4, 0.5, 0.9), std(PALETTE.stone), { receive: true });
  slab.position.y = 0.25;
  group.add(slab);
  const edge = mesh(new THREE.BoxGeometry(6.5, 0.1, 1), std(PALETTE.brass, { metalness: 0.3 }), { cast: false });
  edge.position.y = 0.55;
  group.add(edge);
  [-2.4, 0, 2.4].forEach((x, i) => {
    const lamp = mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: BOX_COLORS[i], emissive: BOX_COLORS[i], emissiveIntensity: 0.9 }), { cast: false });
    lamp.position.set(x, 0.78, 0.2);
    group.add(lamp);
  });
  return { group, anchor: new THREE.Vector3(0, 0.5, 0) };
}

// Where each object lives on the plot and how it's built.
const SPAWNABLES = {
  sign: { key: 'NEON_SIGN', make: makeNeonSign, position: [0, 0.3, -4.2], rotationY: 0, color: PALETTE.neonPink },
  plaque: { key: 'WALL_PLAQUE', make: makeWallPlaque, position: [-4.1, 0.3, -1.4], rotationY: 0.55, color: 0xffe08a },
  frame: { key: 'PICTURE_FRAME', make: makePictureFrame, position: [4.1, 0.3, -1.4], rotationY: -0.55, color: 0xfff1a8 },
  shelf: { key: 'SHELF', make: makeShelf, position: [4.0, 0.3, 3.0], rotationY: -1.05, color: 0x8ef0c8 },
  stairs: { key: 'STAIRS', make: makeStairs, position: [-3.6, 0.3, 3.2], rotationY: -0.85, color: 0xffc145 },
  portal: { key: 'PORTAL', make: makePortal, position: [-2.9, 0.3, 3.4], rotationY: 0.5, color: PALETTE.glow },
  partition: { key: 'PARTITION', make: makePartition, position: [-1.4, 0.3, 1.5], rotationY: 0.35, color: 0xbfe8ff },
  tiles: { key: 'TILE_FLOOR', make: makeTileFloor, position: [0, 0.3, 0.3], rotationY: 0, color: 0x4ecdc4 },
  header: { key: 'ROOF_BANNER', make: makeRoofBanner, position: [0, 0.3, -2.4], rotationY: 0, color: 0xe0504f },
  nav: { key: 'SIDE_PILLARS', make: makePillars, position: [0, 0.3, 1.2], rotationY: 0, color: 0xffd36b },
  main: { key: 'GREAT_HALL', make: makeGreatHall, position: [0, 0.3, 0.3], rotationY: 0, color: 0xd94f6b },
  footer: { key: 'BASE_SLAB', make: makeBaseSlab, position: [0, 0.3, 4.1], rotationY: 0, color: 0xb9b3a8 },
};

/* ================================================================== */
/* The component                                                        */
/* ================================================================== */

export default function HTMLArchitectCanvas({ validation, height = 480, onObjectSpawn, className, style }) {
  const containerRef = useRef(null);
  const worldRef = useRef(null);
  const onSpawnRef = useLatest(onObjectSpawn);

  const sceneState = deriveSceneState(validation);
  const stateKey = JSON.stringify(sceneState);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableState = useMemo(() => sceneState, [stateKey]);

  /* ---------- build the world once ---------- */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = makeSkyTexture();
    scene.fog = new THREE.Fog(0xcfe9ff, 30, 70);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(10, 9, 15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.2, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 9;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.autoRotate = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.5;
    const stopAutoRotate = () => { controls.autoRotate = false; };
    controls.addEventListener('start', stopAutoRotate);

    // Lights
    scene.add(new THREE.HemisphereLight(0xdff2ff, 0x6a8f4a, 0.9));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(8, 14, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // Floating island: everything on the plot is a child, so it all bobs together
    const { island, gridMat, edgeMat, glowLight } = makeIsland();
    scene.add(island);

    const clouds = makeClouds(scene);
    const fireflies = makeFireflies();
    scene.add(fireflies);

    const bulbuli = makeBulbuli();
    island.add(bulbuli.root);

    const world = {
      items: {},           // name -> { obj, born, dying, diedAt, def }
      bursts: [],
      foundation: false,
      foundationLevel: 0,
      time: 0,
      island,
    };
    worldRef.current = world;

    const burst = (localPos, color) => {
      const p = makeSparkleBurst(island.localToWorld(localPos.clone()), color);
      scene.add(p);
      world.bursts.push(p);
    };

    world.sync = (state) => {
      const t = world.time;

      if (state.foundation && !world.foundation) {
        burst(new THREE.Vector3(0, 0.5, 0), PALETTE.glow);
        bulbuli.celebrate(t, null);
        onSpawnRef.current?.('FOUNDATION');
      }
      world.foundation = state.foundation;

      Object.entries(SPAWNABLES).forEach(([name, def]) => {
        const data = state[name];
        const existing = world.items[name];

        if (data && (!existing || existing.dying)) {
          if (existing) { island.remove(existing.obj.group); disposeObject(existing.obj.group); existing.obj.dispose?.(); }
          const obj = def.make(data, () => onSpawnRef.current?.('SHELF_ITEM'));
          obj.group.position.set(...def.position);
          obj.group.rotation.y = def.rotationY;
          obj.group.scale.setScalar(0.001);
          island.add(obj.group);
          obj.init?.(t);
          world.items[name] = { obj, born: t, dying: false, def };

          const center = obj.group.position.clone().add(obj.anchor.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, def.rotationY));
          burst(center, def.color);
          bulbuli.celebrate(t, obj.group.position);
          onSpawnRef.current?.(def.key);
        } else if (data && existing) {
          existing.obj.update?.(data);
        } else if (!data && existing && !existing.dying) {
          existing.dying = true;
          existing.diedAt = t;
        }
      });
    };

    // Resize
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.position.setLength(w / h < 0.9 ? 26 : 20); // pull back on narrow screens
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // Loop
    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      world.time += dt;
      const t = world.time;

      island.position.y = Math.sin(t * 0.6) * 0.18;
      island.rotation.z = Math.sin(t * 0.35) * 0.008;

      // Foundation glow fades in/out and pulses
      const target = world.foundation ? 1 : 0;
      world.foundationLevel += (target - world.foundationLevel) * Math.min(1, dt * 3);
      const pulse = 0.75 + Math.sin(t * 2.4) * 0.25;
      gridMat.opacity = world.foundationLevel * 0.55 * pulse;
      edgeMat.opacity = world.foundationLevel * pulse;
      glowLight.intensity = world.foundationLevel * 3 * pulse;

      // Spawned objects: pop in / shrink out
      Object.entries(world.items).forEach(([name, item]) => {
        const age = t - item.born;
        if (item.dying) {
          const k = clamp01((t - item.diedAt) / SHRINK_TIME);
          item.obj.group.scale.setScalar(Math.max(0.001, 1 - easeIn(k)));
          if (k >= 1) {
            island.remove(item.obj.group);
            disposeObject(item.obj.group);
            item.obj.dispose?.();
            delete world.items[name];
          }
        } else {
          const k = clamp01(age / POP_TIME);
          item.obj.group.scale.setScalar(Math.max(0.001, backOut(k)));
          item.obj.group.position.y = item.def.position[1] + (1 - Math.min(1, k * 1.4)) * 1.2;
        }
        item.obj.tick?.(t, age);
      });

      world.bursts = world.bursts.filter((p) => {
        if (p.userData.tick(dt)) return true;
        scene.remove(p);
        disposeObject(p);
        return false;
      });

      clouds.forEach((c) => {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 35) c.position.x = -35;
      });
      fireflies.userData.tick(t);
      bulbuli.tick(t);

      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.removeEventListener('start', stopAutoRotate);
      controls.dispose();
      Object.values(world.items).forEach((item) => item.obj.dispose?.());
      disposeObject(scene);
      scene.background?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      worldRef.current = null;
    };
  }, [onSpawnRef]);

  /* ---------- react to new validation results ---------- */
  useEffect(() => {
    worldRef.current?.sync(stableState);
  }, [stableState]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 16,
        overflow: 'hidden',
        background: 'linear-gradient(#6ec3ff, #ffe2c4)',
        ...style,
      }}
      role="img"
      aria-label={describeScene(sceneState)}
    />
  );
}
