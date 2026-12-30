'use strict';

window.BingoApp = window.BingoApp || {};

(function (app) {
  function prepNakkasSvg(svg) {
    return svg
      .replace(/<svg\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"\s+width="960"\s+height="300"\s+viewBox="0 0 960 300">/, '<svg class="co-svg" viewBox="0 0 960 300" preserveAspectRatio="xMidYMid meet">')
      .replace(/<rect(?:\s+x="0"\s+y="0"\s+width="960"\s+height="300"|\s+width="100%"\s+height="100%")\s+fill="#FFD200"\s*\/>/, '')
      .replace(/#FFD200/gi, 'var(--theme)');
  }

  // Deterministic PRNG for consistent comic-craft procedural geometry
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function halftonePattern(id, opts) {
    const o = opts || {};
    const spacing = o.spacing || 12;
    const r = o.r || 2.6;
    const fill = o.fill || '#080808';
    const opacity = o.opacity !== undefined ? o.opacity : 0.16;
    const angle = o.angle !== undefined ? o.angle : 25;
    const half = (spacing / 2).toFixed(2);
    return `<pattern id="${id}" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><circle cx="${half}" cy="${half}" r="${r}" fill="${fill}" fill-opacity="${opacity}"/></pattern>`;
  }

  function focusLines(opts) {
    const o = opts || {};
    const cx = o.cx !== undefined ? o.cx : 480;
    const cy = o.cy !== undefined ? o.cy : 150;
    const count = o.count || 42;
    const innerR = o.innerR !== undefined ? o.innerR : 145;
    const outerR = o.outerR !== undefined ? o.outerR : 840;
    const color = o.color || '#080808';
    const opacity = o.opacity !== undefined ? o.opacity : 0.2;
    const maxWidth = o.maxWidth !== undefined ? o.maxWidth : 12;
    const rand = mulberry32(o.seed || 101);
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const parts = [];
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.06;
      const rIn = innerR + (rand() - 0.35) * 55;
      const halfSpread = ((0.004 + rand() * 0.011) * maxWidth) / 10;
      const tipX = (cx + Math.cos(baseAngle) * rIn).toFixed(1);
      const tipY = (cy + Math.sin(baseAngle) * rIn).toFixed(1);
      const x1 = (cx + Math.cos(baseAngle - halfSpread) * outerR).toFixed(1);
      const y1 = (cy + Math.sin(baseAngle - halfSpread) * outerR).toFixed(1);
      const x2 = (cx + Math.cos(baseAngle + halfSpread) * outerR).toFixed(1);
      const y2 = (cy + Math.sin(baseAngle + halfSpread) * outerR).toFixed(1);
      parts.push(`<polygon points="${tipX},${tipY} ${x1},${y1} ${x2},${y2}"/>`);
    }
    return `<g${cls} fill="${color}" fill-opacity="${opacity}">${parts.join('')}</g>`;
  }

  function sunburstRays(opts) {
    const o = opts || {};
    const cx = o.cx !== undefined ? o.cx : 480;
    const cy = o.cy !== undefined ? o.cy : 150;
    const count = o.count || 16;
    const r = o.r || 840;
    const color = o.color || '#FFFFFF';
    const opacity = o.opacity !== undefined ? o.opacity : 0.22;
    const offset = ((o.offsetDeg || 0) * Math.PI) / 180;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const step = (Math.PI * 2) / count;
    const parts = [];
    for (let i = 0; i < count; i += 2) {
      const a1 = offset + i * step;
      const a2 = offset + (i + 0.85) * step;
      const x1 = (cx + Math.cos(a1) * r).toFixed(1);
      const y1 = (cy + Math.sin(a1) * r).toFixed(1);
      const x2 = (cx + Math.cos(a2) * r).toFixed(1);
      const y2 = (cy + Math.sin(a2) * r).toFixed(1);
      parts.push(`<polygon points="${cx},${cy} ${x1},${y1} ${x2},${y2}"/>`);
    }
    return `<g${cls} fill="${color}" fill-opacity="${opacity}"${style}>${parts.join('')}</g>`;
  }

  function speedStreaks(opts) {
    const o = opts || {};
    const count = o.count || 12;
    const yMin = o.yMin !== undefined ? o.yMin : 14;
    const yMax = o.yMax !== undefined ? o.yMax : 286;
    const color = o.color || '#FFFFFF';
    const opacity = o.opacity !== undefined ? o.opacity : 0.65;
    const rand = mulberry32(o.seed || 202);
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const parts = [];
    for (let i = 0; i < count; i++) {
      const y = (yMin + (i / Math.max(1, count - 1)) * (yMax - yMin) + (rand() - 0.5) * 14).toFixed(1);
      const xStart = (-380 + rand() * 1420).toFixed(1);
      const len = (110 + rand() * 240).toFixed(1);
      const h = (2.2 + rand() * 4.2).toFixed(1);
      const xEnd = (Number(xStart) + Number(len)).toFixed(1);
      const yTop = (Number(y) - Number(h) / 2).toFixed(1);
      const yBot = (Number(y) + Number(h) / 2).toFixed(1);
      parts.push(`<polygon points="${xStart},${y} ${xEnd},${yTop} ${xEnd},${yBot}"/>`);
    }
    return `<g${cls} fill="${color}" fill-opacity="${opacity}">${parts.join('')}</g>`;
  }

  function impactBurst(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const outerR = o.outerR || 46;
    const innerR = o.innerR || 20;
    const points = o.points || 12;
    const fill = o.fill || '#FFFFFF';
    const stroke = o.stroke || '#080808';
    const sw = o.strokeWidth !== undefined ? o.strokeWidth : 4;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const coords = [];
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      coords.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
    return `<polygon${cls} points="${coords.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${style}/>`;
  }

  function sparkle4(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const r = o.r || 16;
    const ir = (r * 0.28).toFixed(1);
    const fill = o.fill || '#FFFFFF';
    const stroke = o.stroke || '#080808';
    const sw = o.strokeWidth !== undefined ? o.strokeWidth : 2.8;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const pts = [
      `${cx},${(cy - r).toFixed(1)}`,
      `${(cx + Number(ir)).toFixed(1)},${(cy - Number(ir)).toFixed(1)}`,
      `${(cx + r).toFixed(1)},${cy}`,
      `${(cx + Number(ir)).toFixed(1)},${(cy + Number(ir)).toFixed(1)}`,
      `${cx},${(cy + r).toFixed(1)}`,
      `${(cx - Number(ir)).toFixed(1)},${(cy + Number(ir)).toFixed(1)}`,
      `${(cx - r).toFixed(1)},${cy}`,
      `${(cx - Number(ir)).toFixed(1)},${(cy - Number(ir)).toFixed(1)}`
    ].join(' ');
    return `<polygon${cls} points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${style}/>`;
  }

  function comicCloud(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const s = o.scale !== undefined ? o.scale : 1;
    const fill = o.fill || '#FFFFFF';
    const stroke = o.stroke || '#080808';
    const sw = o.strokeWidth !== undefined ? o.strokeWidth : 4.5;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const d = 'M-34,12 C-48,12 -52,-8 -36,-14 C-34,-32 -10,-36 2,-24 C16,-36 38,-26 36,-8 C50,-4 48,16 32,16 L-28,16 C-32,16 -34,14 -34,12 Z';
    return `<g${cls}${style}><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" transform="translate(${cx},${cy}) scale(${s})"/></g>`;
  }

  function sweatDrop(opts) {
    const o = opts || {};
    const x = o.x || 0;
    const y = o.y || 0;
    const s = o.scale !== undefined ? o.scale : 1;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    return `<g${cls}${style}><g transform="translate(${x},${y}) scale(${s})"><path d="M0,-14 C7,-4 10,3 10,8 A10,10 0 1,1 -10,8 C-10,3 -7,-4 0,-14 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.5" stroke-linejoin="round"/><path d="M-4,4 A5,6 0 0,0 -2,12" fill="none" stroke="#080808" stroke-width="2" stroke-linecap="round"/></g></g>`;
  }

  // Classic 1950s pie-cut cartoon eye (black pupil with crisp white wedge cutout)
  function pieEye(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const r = o.r || 11;
    const dir = o.dir === 'left' ? -1 : 1;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const wx1 = (cx + dir * r * 0.92).toFixed(1);
    const wy1 = (cy - r * 0.45).toFixed(1);
    const wx2 = (cx + dir * r * 0.92).toFixed(1);
    const wy2 = (cy + r * 0.25).toFixed(1);
    return `<g${cls}${style}><circle cx="${cx}" cy="${cy}" r="${(r * 1.28).toFixed(1)}" fill="#FFFFFF" stroke="#080808" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#080808"/><polygon points="${cx},${cy} ${wx1},${wy1} ${wx2},${wy2}" fill="#FFFFFF"/></g>`;
  }

  // Mid-century 1950s sharp 4-point atomic starburst
  function atomicStar(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const r = o.r || 18;
    const ir = (r * 0.2).toFixed(1);
    const fill = o.fill || '#FFFFFF';
    const stroke = o.stroke || '#080808';
    const sw = o.strokeWidth !== undefined ? o.strokeWidth : 2.8;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    const pts = `${cx},${(cy - r).toFixed(1)} ${(cx + Number(ir)).toFixed(1)},${(cy - Number(ir)).toFixed(1)} ${(cx + r).toFixed(1)},${cy} ${(cx + Number(ir)).toFixed(1)},${(cy + Number(ir)).toFixed(1)} ${cx},${(cy + r).toFixed(1)} ${(cx - Number(ir)).toFixed(1)},${(cy + Number(ir)).toFixed(1)} ${(cx - r).toFixed(1)},${cy} ${(cx - Number(ir)).toFixed(1)},${(cy - Number(ir)).toFixed(1)}`;
    return `<polygon${cls} points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${style}/>`;
  }

  // Jaunty 1950s cartoon music note with white sticker outline
  function vintageNote(opts) {
    const o = opts || {};
    const x = o.x || 0;
    const y = o.y || 0;
    const s = o.scale !== undefined ? o.scale : 1;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    return `<g${cls}${style}><g transform="translate(${x},${y}) scale(${s})"><path d="M-12,12 A10,8 0 1,1 -2,12 L-2,-20 L18,-26 L18,-14 L4,-10 L4,12" fill="#080808" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-12" cy="12" rx="10" ry="7.5" fill="#080808"/><path d="M-4,12 L-4,-20 L18,-26 L18,-15 L3,-11 L3,12" fill="#080808"/></g></g>`;
  }

  // 1950s cartoon action dust puff with inner swirl
  function dustPuff(opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const s = o.scale !== undefined ? o.scale : 1;
    const cls = o.cls ? ` class="${o.cls}"` : '';
    const style = o.style ? ` style="${o.style}"` : '';
    return `<g${cls}${style}><g transform="translate(${cx},${cy}) scale(${s})"><path d="M-26,10 C-36,10 -38,-6 -24,-10 C-22,-24 -2,-26 6,-16 C18,-24 34,-14 30,0 C40,4 36,18 22,16 L-20,16 C-24,16 -26,13 -26,10 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4" stroke-linejoin="round"/><path d="M-10,2 C-4,-6 8,-4 8,4" fill="none" stroke="#080808" stroke-width="3" stroke-linecap="round"/></g></g>`;
  }

  // Retro 1950s comic koala clinging to a eucalyptus tree in the natural silhouette of a number 3
  function koalaThreeUnit(opts) {
    const o = opts || {};
    const tx = o.tx !== undefined ? o.tx : 420;
    const scale = o.scale !== undefined ? o.scale : 1;
    const furPat = o.furPat || 'c3-fur';
    const koalaCls = o.koalaCls || 'c3-koala';
    const leafCls = o.leafCls || 'c3-leaf';
    const hasTwig = Boolean(o.hasTwig);
    const wink = Boolean(o.wink);

    // Local coordinates centered around trunk x=0, vertical center y=150
    return `<g transform="translate(${tx},150) scale(${scale}) translate(0,-150)">
      <!-- Left eucalyptus twigs & pointed gum-leaf clusters (kept clear of the right-side '3' silhouette) -->
      <path d="M-14,96 Q-46,78 -72,54" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
      <path d="M-14,96 Q-46,78 -72,54" fill="none" stroke="#080808" stroke-width="5.5" stroke-linecap="round"/>
      <g class="${leafCls}" style="transform-box:view-box;transform-origin:-68px 56px">
        <path d="M-70,55 C-92,38 -114,40 -124,55 C-108,67 -86,66 -70,55 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M-72,55 Q-96,52 -118,55" fill="none" stroke="#080808" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-68,55 C-76,32 -94,22 -108,30 C-100,46 -84,54 -68,55 Z" fill="#FFD200" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M-70,54 Q-86,42 -102,32" fill="none" stroke="#080808" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-54,70 C-72,72 -86,86 -84,102 C-66,98 -54,84 -54,70 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M-56,72 Q-70,84 -80,97" fill="none" stroke="#080808" stroke-width="1.8" stroke-linecap="round"/>
      </g>

      <path d="M-14,198 Q-46,214 -68,236" fill="none" stroke="#FFFFFF" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M-14,198 Q-46,214 -68,236" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round"/>
      <g class="${leafCls}" style="animation-delay:-0.35s;transform-box:view-box;transform-origin:-64px 234px">
        <path d="M-66,235 C-88,232 -108,242 -112,258 C-94,262 -76,250 -66,235 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M-68,236 Q-88,244 -106,255" fill="none" stroke="#080808" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-50,220 C-68,208 -86,210 -94,224 C-78,232 -62,228 -50,220 Z" fill="#FFD200" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M-52,220 Q-70,218 -88,223" fill="none" stroke="#080808" stroke-width="1.8" stroke-linecap="round"/>
      </g>

      <!-- Far-side koala paw tips peeking around the left edge of the trunk -->
      <ellipse cx="-20" cy="133" rx="6" ry="8" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>
      <ellipse cx="-20" cy="222" rx="6" ry="8.5" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>

      <!-- Organic eucalyptus trunk -->
      <path d="M-19,-24 Q-14,150 -20,324 L17,324 Q13,150 18,-24 Z" fill="#080808" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-8,14 Q-5,48 -8,78 M5,96 Q7,138 4,174 M-7,196 Q-4,238 -7,278" fill="none" stroke="#FFD200" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M4,24 L4,58 M-6,118 L-6,158 M5,216 L5,256" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>

      <!-- Animated Cuddly Koala naturally forming a bold '3' -->
      <g class="${koalaCls}" style="transform-box:view-box;transform-origin:42px 150px">
        <!-- Crisp white comic sticker halo around the entire koala '3' silhouette -->
        <g stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" fill="#FFFFFF">
          <!-- Left fluffy ear (reaches left toward trunk to form top-left of the '3') -->
          <path d="M40,56 C26,38 2,40 -2,58 L-7,57 L-3,65 C-5,76 4,86 17,86 L15,91 L24,87 C32,87 40,81 43,72 Z"/>
          <!-- Right fluffy ear (forms top-right curve of the '3') -->
          <path d="M97,56 C110,38 133,42 137,60 L142,59 L138,67 C140,78 131,88 118,88 L120,93 L111,89 C103,89 96,82 94,73 Z"/>
          <!-- Head -->
          <ellipse cx="69" cy="87" rx="40" ry="34"/>
          <!-- Plump chubby body + hugging front arm (middle bar of '3') + hind leg (bottom loop of '3') -->
          <path d="M56,116 L88,118 C92,126 90,132 84,137 C118,144 136,174 128,210 C120,244 82,257 42,248 C20,244 4,239 -4,235 C-12,231 -10,215 2,216 C18,218 36,220 50,217 C67,213 74,198 71,180 C68,163 56,154 38,152 L-3,149 C-13,148 -13,131 -3,131 L44,129 C51,129 55,124 56,116 Z"/>
          <!-- Fluffy round koala stub tail -->
          <circle cx="129" cy="208" r="11"/>
        </g>

        <!-- Fluffy round white koala stub tail -->
        <circle cx="129" cy="208" r="11" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>

        <!-- Plump chubby Koala Torso, Front Hugging Arm (middle bar of '3'), and Chubby Hind Leg (bottom of '3') -->
        <path d="M56,116 L88,118 C92,126 90,132 84,137 C118,144 136,174 128,210 C120,244 82,257 42,248 C20,244 4,239 -4,235 C-12,231 -10,215 2,216 C18,218 36,220 50,217 C67,213 74,198 71,180 C68,163 56,154 38,152 L-3,149 C-13,148 -13,131 -3,131 L44,129 C51,129 55,124 56,116 Z" fill="#FFFFFF"/>
        <path d="M56,116 L88,118 C92,126 90,132 84,137 C118,144 136,174 128,210 C120,244 82,257 42,248 C20,244 4,239 -4,235 C-12,231 -10,215 2,216 C18,218 36,220 50,217 C67,213 74,198 71,180 C68,163 56,154 38,152 L-3,149 C-13,148 -13,131 -3,131 L44,129 C51,129 55,124 56,116 Z" fill="url(#${furPat})" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>

        <!-- Lush pure-white fluffy chest & curved belly patch -->
        <path d="M64,151 C85,156 96,177 91,199 C87,214 75,221 58,219 C71,211 75,196 72,179 C69,165 66,157 64,151 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Cute chubby thigh / haunch curve -->
        <path d="M62,226 C72,212 92,210 103,222" fill="none" stroke="#080808" stroke-width="3.6" stroke-linecap="round"/>

        <!-- Big Fluffy Tufted Left Koala Ear (reaches toward trunk as top-left terminal of the '3') -->
        <path d="M40,56 C26,38 2,40 -2,58 L-7,57 L-3,65 C-5,76 4,86 17,86 L15,91 L24,87 C32,87 40,81 43,72 Z" fill="#FFFFFF"/>
        <path d="M40,56 C26,38 2,40 -2,58 L-7,57 L-3,65 C-5,76 4,86 17,86 L15,91 L24,87 C32,87 40,81 43,72 Z" fill="url(#${furPat})" stroke="#080808" stroke-width="4.6" stroke-linejoin="round"/>
        <path d="M33,63 C25,53 12,54 9,63 C7,70 12,78 21,79 C29,80 35,72 33,63 Z" fill="#FFFFFF" stroke="#080808" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M27,65 L17,62 M26,71 L15,72" stroke="#080808" stroke-width="2.1" stroke-linecap="round"/>

        <!-- Big Fluffy Tufted Right Koala Ear (top-right arch of the '3') -->
        <path d="M97,56 C110,38 133,42 137,60 L142,59 L138,67 C140,78 131,88 118,88 L120,93 L111,89 C103,89 96,82 94,73 Z" fill="#FFFFFF"/>
        <path d="M97,56 C110,38 133,42 137,60 L142,59 L138,67 C140,78 131,88 118,88 L120,93 L111,89 C103,89 96,82 94,73 Z" fill="url(#${furPat})" stroke="#080808" stroke-width="4.6" stroke-linejoin="round"/>
        <path d="M104,64 C112,54 125,55 128,64 C130,71 125,79 116,80 C108,81 102,73 104,64 Z" fill="#FFFFFF" stroke="#080808" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M110,66 L120,63 M111,72 L122,73" stroke="#080808" stroke-width="2.1" stroke-linecap="round"/>

        <!-- Wide Chubby-Cheeked Koala Head (with fluffy cheek fur tufts!) -->
        <path d="M30,89 C28,64 47,50 69,50 C91,50 110,64 108,89 L113,94 L106,99 C102,115 87,123 69,123 C51,123 36,115 32,99 L25,94 Z" fill="#FFFFFF"/>
        <path d="M30,89 C28,64 47,50 69,50 C91,50 110,64 108,89 L113,94 L106,99 C102,115 87,123 69,123 C51,123 36,115 32,99 L25,94 Z" fill="url(#${furPat})" stroke="#080808" stroke-width="4.8" stroke-linejoin="round"/>
        <!-- Cute crown fur tuft -->
        <path d="M60,51 L63,43 L69,49 L75,43 L78,51" fill="#FFFFFF" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>

        <!-- Soft white inner face / chubby cheek mask -->
        <path d="M35,95 C35,79 49,71 69,71 C89,71 103,79 103,95 C103,112 89,121 69,121 C49,121 35,112 35,95 Z" fill="#FFFFFF"/>

        <!-- Rosy theme-accent cheek ovals -->
        <ellipse cx="45" cy="101" rx="6.2" ry="3.8" fill="#FFD200" stroke="#080808" stroke-width="1.8"/>
        <ellipse cx="93" cy="101" rx="6.2" ry="3.8" fill="#FFD200" stroke="#080808" stroke-width="1.8"/>

        <!-- Expressive 1950s cartoon eyebrows & eyes -->
        <path d="M44,75 Q50,70 56,74 M82,74 Q88,70 94,75" fill="none" stroke="#080808" stroke-width="2.6" stroke-linecap="round"/>
        ${wink
          ? `<path d="M45,86 Q51,79 57,86" fill="none" stroke="#080808" stroke-width="3.2" stroke-linecap="round"/>`
          : `<ellipse cx="51" cy="86" rx="4.3" ry="5.5" fill="#080808"/><circle cx="49.5" cy="83.6" r="1.8" fill="#FFFFFF"/>`
        }
        <ellipse cx="87" cy="86" rx="4.3" ry="5.5" fill="#080808"/>
        <circle cx="85.5" cy="83.6" r="1.8" fill="#FFFFFF"/>

        <!-- Iconic big glossy black leathery oval koala nose -->
        <rect x="59" y="81" width="20" height="26" rx="10" fill="#080808" stroke="#080808" stroke-width="1.5"/>
        <ellipse cx="65.5" cy="88.5" rx="3.2" ry="4.8" fill="#FFFFFF"/>
        <circle cx="65" cy="102.5" r="1.4" fill="#FFFFFF" opacity="0.75"/>
        <circle cx="73" cy="102.5" r="1.4" fill="#FFFFFF" opacity="0.75"/>

        <!-- Sweet happy koala smile (+ optional eucalyptus leaf twig) -->
        <path d="M60,111.5 Q64.5,116.5 69,111.5 Q73.5,116.5 78,111.5" fill="none" stroke="#080808" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        ${hasTwig ? `
          <path d="M75,114 Q91,118 104,112" fill="none" stroke="#080808" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M98,114 C107,104 121,107 119,118 C111,125 100,121 98,114 Z" fill="#FFD200" stroke="#080808" stroke-width="2.8" stroke-linejoin="round"/>
        ` : ''}

        <!-- Front & Hind Clawed White Koala Paws hugging the eucalyptus trunk -->
        <g fill="#FFFFFF" stroke="#080808" stroke-width="3.6" stroke-linejoin="round">
          <rect x="-15" y="130" width="20" height="19" rx="8.5"/>
          <rect x="-15" y="216" width="21" height="20" rx="9"/>
        </g>
        <path d="M-14,136.5 L-4,136.5 M-14,142.5 L-4,142.5 M-14,223 L-3,223 M-14,229.5 L-3,229.5" stroke="#080808" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function buildSvg(css, defs, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="300" viewBox="0 0 960 300"><style>${css}</style>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  }

  // Comic-craft SVG scenes with halftone depth, cel-shading & anime cutaway motion
  const RAW_SCENES = {
    1: buildSvg(`
      @keyframes c1-popup{0%{transform:translateY(215px) scale(0.88,1.14)} 13%{transform:translateY(-16px) scale(1.07,0.93)} 21%{transform:translateY(5px) scale(0.97,1.03)} 27%,100%{transform:translateY(0px) scale(1,1)}}
      .c1-popup{animation:c1-popup 2.6s cubic-bezier(0.22,1,0.36,1) 1 forwards}
      @keyframes c1-focus{0%{transform:scale(1) rotate(0deg)} 100%{transform:scale(1.04) rotate(1.8deg)}}
      .c1-focus{animation:c1-focus 0.2s steps(2,end) infinite}
      @keyframes c1-pupil{0%,24%{transform:translateX(0px)} 31%,38%{transform:translateX(-6px)} 41%,46%{transform:translateX(6px)} 48%,100%{transform:translateX(0px)}}
      .c1-pupil{animation:c1-pupil 2.6s ease-in-out 1 forwards}
      @keyframes c1-blink{0%,47%{transform:scaleY(0)} 51%,76%{transform:scaleY(1)} 81%,100%{transform:scaleY(0)}}
      .c1-blink{animation:c1-blink 2.6s ease-in-out 1 forwards}
      @keyframes c1-ping{0%,47%{opacity:0;transform:scale(0.2) rotate(-25deg)} 54%{opacity:1;transform:scale(1.45) rotate(12deg)} 72%{opacity:0.95;transform:scale(1.05) rotate(24deg)} 84%,100%{opacity:0;transform:scale(0.3) rotate(42deg)}}
      .c1-ping{animation:c1-ping 2.6s ease-out 1 forwards}
      @keyframes c1-gleam{0%,20%{transform:translateX(-190px)} 44%,100%{transform:translateX(270px)}}
      .c1-gleam{animation:c1-gleam 2.6s ease-in-out 1 forwards}
      @keyframes c1-clank{0%,10%{opacity:0;transform:scale(0.4)} 16%{opacity:1;transform:scale(1.2)} 28%,100%{opacity:0;transform:scale(1.5)}}
      .c1-clank{animation:c1-clank 2.6s ease-out 1 forwards}
      @keyframes c1-star{0%{opacity:0.35;transform:scale(0.65) rotate(-8deg)} 100%{opacity:1;transform:scale(1.22) rotate(14deg)}}
      .c1-star{animation:c1-star 0.45s ease-in-out infinite alternate}
    `,
    halftonePattern('c1-ht', { spacing: 12, r: 3.4, fill: '#080808', opacity: 0.25, angle: 24 }) +
    `<clipPath id="c1-helm-clip"><path d="M374,204 L374,36 C374,24 418,20 480,20 C542,20 586,24 586,36 L586,204 L656,242 L666,296 L294,296 L304,242 Z"/></clipPath>`,
    `<polygon points="-420,0 260,0 140,300 -420,300" fill="url(#c1-ht)"/>
    <polygon points="740,0 1380,0 1380,300 840,300" fill="url(#c1-ht)"/>
    <g class="c1-focus" style="transform-box:view-box;transform-origin:480px 132px">` +
      focusLines({ cx: 480, cy: 132, count: 44, innerR: 150, outerR: 840, color: '#080808', opacity: 0.18, seed: 11, maxWidth: 12 }) +
    `</g>` +
    sparkle4({ cx: 262, cy: 84, r: 20, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c1-star', style: 'transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 696, cy: 92, r: 20, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c1-star', style: 'animation-delay:-0.22s;transform-box:fill-box;transform-origin:center' }) +
    `<g class="c1-popup" style="transform-box:view-box;transform-origin:480px 280px">
      <path d="M392,216 L392,48 C392,36 436,32 498,32 C560,32 604,36 604,48 L604,216 L674,254 L684,306 L312,306 L322,254 Z" fill="url(#c1-ht)"/>
      <path d="M374,204 L374,36 C374,24 418,20 480,20 C542,20 586,24 586,36 L586,204 L656,242 L666,296 L294,296 L304,242 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M374,204 L374,36 C374,24 418,20 480,20 C542,20 586,24 586,36 L586,204 L656,242 L666,296 L294,296 L304,242 Z" fill="#080808"/>
      <g clip-path="url(#c1-helm-clip)">
        <path d="M518,20 L586,20 L666,296 L560,296 L518,204 Z" fill="url(#c1-ht)"/>
        <polygon points="340,10 390,10 332,305 282,305" class="c1-gleam" fill="#FFFFFF" opacity="0.28"/>
      </g>
      <path d="M392,46 L410,42 L406,196 L388,196 Z" fill="#FFFFFF" opacity="0.26"/>
      <path d="M542,84 L558,76 M548,92 L560,86 M398,176 L414,182" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.45"/>
      <path d="M374,64 Q480,52 586,64" fill="none" stroke="#FFD200" stroke-width="5"/>
      <path d="M342,218 Q480,200 618,218" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="396" cy="44" r="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="438" cy="40" r="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="480" cy="38" r="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="522" cy="40" r="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="564" cy="44" r="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="350" cy="254" r="5.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="480" cy="248" r="5.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="610" cy="254" r="5.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="387" y="99" width="186" height="52" rx="9" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>
      <rect x="394" y="105" width="172" height="40" rx="6" fill="#080808"/>
      <circle cx="444" cy="125" r="18" fill="#FFFFFF"/>
      <g class="c1-pupil" style="transform-box:view-box;transform-origin:444px 125px">
        <circle cx="444" cy="125" r="10.5" fill="#FFD200" stroke="#080808" stroke-width="2.5"/>
        <circle cx="444" cy="125" r="5.5" fill="#080808"/>
        <circle cx="440" cy="120" r="2.8" fill="#FFFFFF"/>
      </g>
      <circle cx="516" cy="125" r="18" fill="#FFFFFF"/>
      <g class="c1-pupil" style="transform-box:view-box;transform-origin:516px 125px">
        <circle cx="516" cy="125" r="10.5" fill="#FFD200" stroke="#080808" stroke-width="2.5"/>
        <circle cx="516" cy="125" r="5.5" fill="#080808"/>
        <circle cx="512" cy="120" r="2.8" fill="#FFFFFF"/>
      </g>
      <rect x="494" y="105" width="44" height="40" class="c1-blink" fill="#080808" style="transform-box:view-box;transform-origin:516px 105px"/>
      <path d="M499,127 Q516,116 533,127" class="c1-blink" fill="none" stroke="#FFD200" stroke-width="4" stroke-linecap="round" style="transform-box:view-box;transform-origin:516px 122px"/>
    </g>` +
    impactBurst({ cx: 292, cy: 238, outerR: 28, innerR: 12, points: 8, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c1-clank', style: 'transform-box:view-box;transform-origin:292px 238px' }) +
    impactBurst({ cx: 668, cy: 238, outerR: 28, innerR: 12, points: 8, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c1-clank', style: 'transform-box:view-box;transform-origin:668px 238px' }) +
    `<g class="c1-ping" style="transform-box:view-box;transform-origin:560px 96px">
      <line x1="560" y1="64" x2="560" y2="52" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <line x1="592" y1="96" x2="604" y2="96" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <line x1="582" y1="74" x2="592" y2="64" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>` +
      sparkle4({ cx: 560, cy: 96, r: 24, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3 }) +
    `</g>`
    ),

    2: buildSvg(`
      @keyframes c2-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c2-sun{animation:c2-sun 3.2s linear infinite}
      @keyframes c2-wave-slow{0%{transform:translateX(0px)} 100%{transform:translateX(-90px)}}
      .c2-wave-slow{animation:c2-wave-slow 1.2s linear infinite}
      @keyframes c2-wave-fast{0%{transform:translateX(0px)} 100%{transform:translateX(-90px)}}
      .c2-wave-fast{animation:c2-wave-fast 0.78s linear infinite reverse}
      @keyframes c2-bob{0%{transform:translateY(-8px) rotate(-5deg) scale(0.98,1.03)} 100%{transform:translateY(8px) rotate(5deg) scale(1.04,0.96)}}
      .c2-bob{animation:c2-bob 0.5s ease-in-out infinite alternate}
      @keyframes c2-wing{0%{transform:rotate(-15deg) scaleY(0.88)} 100%{transform:rotate(20deg) scaleY(1.08)}}
      .c2-wing{animation:c2-wing 0.26s ease-in-out infinite alternate}
      @keyframes c2-jaw{0%,55%{transform:rotate(0deg)} 78%{transform:rotate(18deg)} 100%{transform:rotate(0deg)}}
      .c2-jaw{animation:c2-jaw 0.5s ease-in-out infinite}
      @keyframes c2-quack{0%,45%{opacity:0.15;transform:scale(0.75)} 78%{opacity:1;transform:scale(1.18)} 100%{opacity:0.2;transform:scale(0.85)}}
      .c2-quack{animation:c2-quack 0.5s ease-out infinite}
      @keyframes c2-bub{0%{opacity:0.95;transform:translateY(8px) scale(0.8)} 100%{opacity:0.1;transform:translateY(-28px) scale(1.18)}}
      .c2-bub{animation:c2-bub 0.88s ease-out infinite}
    `,
    halftonePattern('c2-ht-w', { spacing: 11, r: 2.8, fill: '#FFFFFF', opacity: 0.36, angle: 18 }) +
    halftonePattern('c2-ht-d', { spacing: 11, r: 2.6, fill: '#080808', opacity: 0.22, angle: 24 }),
    sunburstRays({ cx: 480, cy: 175, count: 16, r: 840, color: '#FFFFFF', opacity: 0.24, cls: 'c2-sun', style: 'transform-box:view-box;transform-origin:480px 175px' }) +
    comicCloud({ cx: 208, cy: 66, scale: 1.05, fill: 'url(#c2-ht-w)', stroke: '#080808', strokeWidth: 3.5 }) +
    comicCloud({ cx: 766, cy: 64, scale: 0.95, fill: 'url(#c2-ht-w)', stroke: '#080808', strokeWidth: 3.5 }) +
    `<path d="M -420 202 Q -397.5 186 -375 202 T -330 202 Q -307.5 186 -285 202 T -240 202 Q -217.5 186 -195 202 T -150 202 Q -127.5 186 -105 202 T -60 202 Q -37.5 186 -15 202 T 30 202 Q 52.5 186 75 202 T 120 202 Q 142.5 186 165 202 T 210 202 Q 232.5 186 255 202 T 300 202 Q 322.5 186 345 202 T 390 202 Q 412.5 186 435 202 T 480 202 Q 502.5 186 525 202 T 570 202 Q 592.5 186 615 202 T 660 202 Q 682.5 186 705 202 T 750 202 Q 772.5 186 795 202 T 840 202 Q 862.5 186 885 202 T 930 202 Q 952.5 186 975 202 T 1020 202 Q 1042.5 186 1065 202 T 1110 202 Q 1132.5 186 1155 202 T 1200 202 Q 1222.5 186 1245 202 T 1290 202 Q 1312.5 186 1335 202 T 1380 202 L 1380 340 L -420 340 Z" class="c2-wave-slow" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
    <g class="c2-bob" style="transform-box:view-box;transform-origin:480px 156px">
      <path d="M376,170 C366,138 386,118 408,132 C424,142 446,138 458,124 C446,92 464,48 510,48 C550,48 574,80 562,114 C574,136 572,176 540,198 C506,220 426,220 392,198 C380,190 378,180 376,170 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M376,170 C366,138 386,118 408,132 C424,142 446,138 458,124 C446,92 464,48 510,48 C550,48 574,80 562,114 C574,136 572,176 540,198 C506,220 426,220 392,198 C380,190 378,180 376,170 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M394,196 C432,212 508,212 544,190 C562,176 566,154 562,134 C554,166 530,186 488,192 C446,198 406,188 386,174 C384,184 388,192 394,196 Z" fill="url(#c2-ht-d)"/>
      <path d="M494,50 Q482,24 508,30 Q502,42 520,35 Q510,46 520,50" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M472,82 C474,64 494,56 510,59" fill="none" stroke="#FFD200" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M556,112 C578,120 606,120 612,112 C606,128 574,136 552,126 Z" class="c2-jaw" fill="#FFD200" stroke="#080808" stroke-width="4.5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:556px 114px"/>
      <path d="M556,98 C584,90 614,94 618,108 C600,118 572,118 552,114 C548,110 548,102 556,98 Z" fill="#FFD200" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="576" cy="103" r="2.8" fill="#080808"/>` +
      pieEye({ cx: 534, cy: 83, r: 10.5, dir: 'right' }) +
      `<ellipse cx="523" cy="104" rx="9.5" ry="5.5" fill="#FFD200" stroke="#080808" stroke-width="2"/>
      <path d="M434,158 C460,142 496,152 492,176 C488,192 464,196 452,188 C442,196 424,186 434,158 Z" class="c2-wing" fill="#FFD200" stroke="#080808" stroke-width="5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:462px 168px"/>
      <path d="M448,168 Q466,164 478,174" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M634,88 Q650,104 636,122 M648,80 Q670,104 650,130" class="c2-quack" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:632px 105px"/>
    </g>
    <circle cx="342" cy="138" r="10" class="c2-bub" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>
    <circle cx="320" cy="108" r="7" class="c2-bub" fill="#FFFFFF" stroke="#080808" stroke-width="3" style="animation-delay:-0.35s"/>
    <circle cx="352" cy="86" r="5" class="c2-bub" fill="#FFFFFF" stroke="#080808" stroke-width="2.5" style="animation-delay:-0.65s"/>
    <path d="M -420 236 Q -397.5 220 -375 236 T -330 236 Q -307.5 220 -285 236 T -240 236 Q -217.5 220 -195 236 T -150 236 Q -127.5 220 -105 236 T -60 236 Q -37.5 220 -15 236 T 30 236 Q 52.5 220 75 236 T 120 236 Q 142.5 220 165 236 T 210 236 Q 232.5 220 255 236 T 300 236 Q 322.5 220 345 236 T 390 236 Q 412.5 220 435 236 T 480 236 Q 502.5 220 525 236 T 570 236 Q 592.5 220 615 236 T 660 236 Q 682.5 220 705 236 T 750 236 Q 772.5 220 795 236 T 840 236 Q 862.5 220 885 236 T 930 236 Q 952.5 220 975 236 T 1020 236 Q 1042.5 220 1065 236 T 1110 236 Q 1132.5 220 1155 236 T 1200 236 Q 1222.5 220 1245 236 T 1290 236 Q 1312.5 220 1335 236 T 1380 236 L 1380 340 L -420 340 Z" class="c2-wave-fast" fill="#080808" stroke="#FFFFFF" stroke-width="4.5"/>`
    ),

    3: buildSvg(`
      @keyframes c3-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c3-sun{animation:c3-sun 3.4s linear infinite}
      @keyframes c3-koala{0%{transform:translateY(-5px) rotate(-2deg) scale(0.98,1.03)} 100%{transform:translateY(6px) rotate(2deg) scale(1.03,0.97)}}
      .c3-koala{animation:c3-koala 0.6s ease-in-out infinite alternate}
      @keyframes c3-leaf{0%{transform:rotate(-8deg)} 100%{transform:rotate(9deg)}}
      .c3-leaf{animation:c3-leaf 0.85s ease-in-out infinite alternate}
      @keyframes c3-star{0%{opacity:0.3;transform:scale(0.6) rotate(-10deg)} 100%{opacity:1;transform:scale(1.2) rotate(12deg)}}
      .c3-star{animation:c3-star 0.52s ease-in-out infinite alternate}
    `,
    halftonePattern('c3-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 24 }) +
    halftonePattern('c3-fur', { spacing: 6, r: 1.9, fill: '#080808', opacity: 0.72, angle: 20 }),
    `<polygon points="-420,0 240,0 140,300 -420,300" fill="url(#c3-ht)"/>
    <polygon points="720,0 1380,0 1380,300 820,300" fill="url(#c3-ht)"/>` +
    sunburstRays({ cx: 465, cy: 150, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c3-sun', style: 'transform-box:view-box;transform-origin:465px 150px' }) +
    atomicStar({ cx: 256, cy: 186, r: 17, cls: 'c3-star', style: 'transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 682, cy: 92, r: 19, cls: 'c3-star', style: 'animation-delay:-0.26s;transform-box:fill-box;transform-origin:center' }) +
    koalaThreeUnit({ tx: 422, scale: 1.0, furPat: 'c3-fur', koalaCls: 'c3-koala', leafCls: 'c3-leaf', hasTwig: true })
    ),

    4: buildSvg(`
      @keyframes c4-fist{0%,28%{transform:translate(-40px,-18px) rotate(-18deg) scale(0.94)} 48%,70%{transform:translate(16px,3px) rotate(4deg) scale(1.07,0.95)} 86%,100%{transform:translate(-10px,-4px) rotate(-6deg) scale(1)}}
      .c4-fist{animation:c4-fist 0.68s cubic-bezier(0.22,1,0.36,1) infinite}
      @keyframes c4-door{0%,42%{transform:rotate(0deg) translateX(0px)} 52%,68%{transform:rotate(2.4deg) translateX(8px)} 82%{transform:rotate(-0.8deg) translateX(-2px)} 100%{transform:rotate(0deg) translateX(0px)}}
      .c4-door{animation:c4-door 0.68s ease-out infinite}
      @keyframes c4-impact{0%,40%{opacity:0;transform:scale(0.2) rotate(-12deg)} 54%,70%{opacity:1;transform:scale(1.26) rotate(8deg)} 92%,100%{opacity:0;transform:scale(1.55) rotate(16deg)}}
      .c4-impact{animation:c4-impact 0.68s ease-out infinite}
      @keyframes c4-knob{0%,42%{transform:rotate(0deg)} 56%,70%{transform:rotate(20deg)} 100%{transform:rotate(0deg)}}
      .c4-knob{animation:c4-knob 0.68s ease-out infinite}
      @keyframes c4-sweat{0%,44%{opacity:0;transform:translate(0,4px) scale(0.5)} 58%,76%{opacity:1;transform:translate(8px,-12px) scale(1.05)} 100%{opacity:0;transform:translate(14px,-22px) scale(0.75)}}
      .c4-sweat{animation:c4-sweat 0.68s ease-out infinite}
    `,
    halftonePattern('c4-ht', { spacing: 11, r: 3.2, fill: '#080808', opacity: 0.24, angle: 26 }),
    `<polygon points="-420,0 410,0 300,300 -420,300" fill="url(#c4-ht)"/>` +
    focusLines({ cx: 506, cy: 124, count: 34, innerR: 75, outerR: 760, color: '#FFFFFF', opacity: 0.34, seed: 44, maxWidth: 11 }) +
    `<g class="c4-door" style="transform-box:view-box;transform-origin:606px 280px">
      <rect x="520" y="32" width="206" height="266" rx="8" fill="url(#c4-ht)"/>
      <rect x="504" y="20" width="206" height="266" rx="8" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <rect x="504" y="20" width="206" height="266" rx="8" fill="#080808"/>
      <rect x="520" y="33" width="174" height="240" rx="4" fill="#FFFFFF"/>
      <rect x="536" y="48" width="62" height="84" rx="4" fill="#FFD200" stroke="#080808" stroke-width="5"/>
      <rect x="616" y="48" width="62" height="84" rx="4" fill="#FFD200" stroke="#080808" stroke-width="5"/>
      <rect x="536" y="154" width="62" height="100" rx="4" fill="#080808"/>
      <rect x="616" y="154" width="62" height="100" rx="4" fill="#080808"/>
      <rect x="542" y="160" width="16" height="88" rx="2" fill="url(#c4-ht)"/>
      <rect x="622" y="160" width="16" height="88" rx="2" fill="url(#c4-ht)"/>
      <g class="c4-knob" style="transform-box:view-box;transform-origin:666px 142px">
        <circle cx="666" cy="142" r="12" fill="#FFD200" stroke="#080808" stroke-width="4.5"/>
        <circle cx="666" cy="142" r="4" fill="#080808"/>
      </g>` +
      sweatDrop({ x: 718, y: 54, scale: 0.95, cls: 'c4-sweat', style: 'transform-box:view-box;transform-origin:718px 54px' }) +
    `</g>
    <g class="c4-impact" style="transform-box:view-box;transform-origin:506px 124px">` +
      impactBurst({ cx: 506, cy: 124, outerR: 58, innerR: 23, points: 10, fill: '#FFD200', stroke: '#080808', strokeWidth: 4.5 }) +
      `<circle cx="506" cy="124" r="70" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="18 14"/>
      <path d="M542,74 Q572,124 542,174 M558,86 Q584,124 558,162" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g class="c4-fist" style="transform-box:view-box;transform-origin:260px 185px">
      <path d="M168,162 L106,176 M176,192 L120,206 M186,216 L136,230" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
      <path d="M200,174 L350,136 L362,196 L212,234 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M200,174 L350,136 L362,196 L212,234 Z" fill="#080808"/>
      <rect x="343" y="136" width="24" height="60" rx="4" fill="#FFFFFF" stroke="#080808" stroke-width="4.5" transform="rotate(-13 355 166)"/>
      <circle cx="356" cy="178" r="5" fill="#FFD200" stroke="#080808" stroke-width="2.5"/>
      <path d="M364,136 C380,104 418,90 462,92 C486,93 496,102 490,113 C499,117 500,129 489,134 C495,140 492,151 480,154 C484,162 478,171 464,172 L404,182 C384,186 372,182 368,174 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
      <path d="M402,176 L464,166 C474,165 478,160 476,154 L412,164 Z" fill="url(#c4-ht)"/>
      <path d="M454,111 L489,113 M450,131 L488,134 M448,150 L479,154" fill="none" stroke="#080808" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M374,134 C394,118 424,118 438,134 C446,144 438,158 420,158 L384,154" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>` +
    dustPuff({ cx: 486, cy: 266, scale: 0.72, cls: 'c4-impact', style: 'transform-box:view-box;transform-origin:486px 266px' })
    ),

    7: buildSvg(`
      @keyframes c7-judge{0%{opacity:0;transform:translateY(55px) scale(0.9,1.08)} 75%{opacity:1;transform:translateY(-6px) scale(1.03,0.97)} 100%{opacity:1;transform:translateY(0) scale(1)}}
      .c7-judge{animation:c7-judge 0.42s cubic-bezier(0.22,1,0.36,1) 1 both}
      @keyframes c7-paddle{0%{transform:rotate(-8deg) translateY(3px) scale(0.95)} 100%{transform:rotate(8deg) translateY(-7px) scale(1.07)}}
      .c7-paddle{animation:c7-paddle 0.52s ease-in-out infinite alternate}
      @keyframes c7-bulb-a{0%,49%{opacity:1} 50%,100%{opacity:0.28}}
      .c7-bulb-a{animation:c7-bulb-a 0.52s steps(1,end) infinite}
      @keyframes c7-bulb-b{0%,49%{opacity:0.28} 50%,100%{opacity:1}}
      .c7-bulb-b{animation:c7-bulb-b 0.52s steps(1,end) infinite}
      @keyframes c7-star{0%{opacity:0.25;transform:scale(0.55) rotate(-10deg)} 100%{opacity:1;transform:scale(1.24) rotate(12deg)}}
      .c7-star{animation:c7-star 0.48s ease-in-out infinite alternate}
    `,
    halftonePattern('c7-ht', { spacing: 11, r: 3.0, fill: '#080808', opacity: 0.22, angle: 20 }),
    `<polygon points="-420,0 180,0 80,235 -420,235" fill="url(#c7-ht)"/>
    <polygon points="780,0 1380,0 1380,235 880,235" fill="url(#c7-ht)"/>` +
    sunburstRays({ cx: 480, cy: 250, count: 18, r: 860, color: '#FFFFFF', opacity: 0.22 }) +
    `<polygon points="180,0 50,260 230,260" fill="#FFFFFF" opacity="0.24"/>
    <polygon points="480,0 310,260 650,260" fill="#FFFFFF" opacity="0.3"/>
    <polygon points="780,0 730,260 910,260" fill="#FFFFFF" opacity="0.24"/>
    <g class="c7-judge" style="animation-delay:0s">
      <!-- Judge 1: Male — 1950s quiff, neutral expression, seamless ears, tuxedo & bow tie -->
      <path d="M136,242 L142,191 C146,174 165,168 198,168 C220,168 232,172 240,185 L248,154 L264,154 L262,198 C261,210 250,215 236,213 L236,242 Z" fill="#080808"/>
      <line x1="249" y1="163" x2="263" y2="163" stroke="#FFFFFF" stroke-width="3.2"/>
      <path d="M179,168 L198,217 L217,168 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
      <path d="M188,156 L188,171 L198,177 L208,171 L208,156 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="181,168 188,168 196,177 183,182" fill="#FFFFFF" stroke="#080808" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="215,168 208,168 200,177 213,182" fill="#FFFFFF" stroke="#080808" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M184,177 L198,183 L184,190 Z M212,177 L198,183 L212,190 Z" fill="#080808" stroke="#080808" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="195" y="180" width="6" height="6.5" rx="2" fill="#080808"/>
      <path d="M171,123 C171,99 225,99 225,123 L225,128 C232,127 235,134 233,141 C232,146 227,148 223,146 C221,159 211,167 198,167 C185,167 175,159 173,146 C169,148 164,146 163,141 C161,134 164,127 171,128 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M167,134 Q170,137 168,141 M229,134 Q226,137 228,141" fill="none" stroke="#080808" stroke-width="2" stroke-linecap="round"/>
      <path d="M170,131 C166,117 167,103 173,96 C166,89 169,79 182,80 C179,86 182,89 189,87 C205,83 223,89 227,105 C229,114 228,123 226,131 L221,131 L220,116 C216,108 205,107 193,109 C182,111 176,114 175,120 L174,131 Z" fill="#080808"/>
      <path d="M180,122.5 Q186,120.5 192,122 M204,122 Q210,120.5 216,122.5" fill="none" stroke="#080808" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="187.5" cy="132.5" rx="3.2" ry="4.5" fill="#080808"/>
      <ellipse cx="208.5" cy="132.5" rx="3.2" ry="4.5" fill="#080808"/>
      <path d="M197.5,131.5 L196.5,141 Q196.5,143.5 200.5,143" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M191,152.5 L205,152.5" fill="none" stroke="#080808" stroke-width="2.8" stroke-linecap="round"/>
    </g>
    <g class="c7-judge" style="animation-delay:0.08s">
      <!-- Judge 2: Female — Sleek curtain-parted bob, hoop earrings, smaller kiss lips, seamless neck-to-chest -->
      <path d="M337,172 C329,142 336,96 378,96 C420,96 427,142 419,172 C411,177 401,174 396,168 L360,168 C355,174 345,177 337,172 Z" fill="#080808"/>
      <path d="M371,158 L371,173 C369,177 356,178 344,183 C337,186 334,194 332,208 L328,242 L412,242 L410,213 C422,216 432,213 435,204 L444,151 L431,148 L420,192 C414,182 404,178 386,176 C385,175 385,173 385,158 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M342,242 L347,183 L355,181 L363,193 Q378,203 393,193 L401,181 L408,183 L412,242 Z" fill="#080808" stroke="#080808" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="348.5" cy="151" r="6" fill="none" stroke="#FFFFFF" stroke-width="2.7"/>
      <circle cx="407.5" cy="151" r="6" fill="none" stroke="#FFFFFF" stroke-width="2.7"/>
      <path d="M351,133 C351,106 405,106 405,133 C405,156 392,168 378,168 C364,168 351,156 351,133 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.6"/>
      <path d="M343,150 C341,118 356,98 378,98 C400,98 415,118 413,150 L404,146 C404,130 395,117 377,108 C361,117 352,130 352,146 Z" fill="#080808"/>
      <path d="M360,125 Q366.5,120.5 372.5,124 M383.5,124 Q389.5,120.5 396,125" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="368" cy="134.5" rx="3.2" ry="4.4" fill="#080808"/>
      <ellipse cx="388" cy="134.5" rx="3.2" ry="4.4" fill="#080808"/>
      <path d="M365,132 L361,129.5 M391,132 L395,129.5" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M378,135.5 L377.2,142 Q377.2,144 380.2,143.5" fill="none" stroke="#080808" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M371.5,152.2 C373.2,149 376,149 378,150.8 C380,149 382.8,149 384.5,152.2 C382.6,156.8 380.2,157.5 378,157.2 C375.8,157.5 373.4,156.8 371.5,152.2 Z" fill="#080808"/>
      <path d="M374.5,152.6 Q378,153.6 381.5,152.6" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <g class="c7-judge" style="animation-delay:0.16s">
      <!-- Judge 3: Female — Wavy 1950s hair, pearl-drop earrings, seamless neck-to-shoulders, ruffled collar -->
      <path d="M536,166 C524,161 523,146 531,138 C523,127 527,108 543,104 C548,88 566,84 578,89 C591,84 608,88 614,104 C629,108 633,127 625,138 C633,146 631,161 620,166 C610,172 598,170 592,164 L564,164 C558,170 546,172 536,166 Z" fill="#080808"/>
      <path d="M571,154 L571,169 C569,173 554,175 540,180 C534,183 531,192 528,208 L524,242 L612,242 L610,211 C622,214 632,211 635,202 L643,147 L630,144 L619,189 C613,179 602,175 585,172 L585,154 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M538,242 L544,194 Q578,206 610,194 L612,242 Z" fill="#080808" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
      <path d="M533,187 Q543,198 555,192 Q566,202 578,194 Q590,202 601,192 Q611,198 621,187 L614,176 Q596,186 578,184 Q560,186 540,176 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M555,184 L555,192 M578,185 L578,194 M601,184 L601,192" stroke="#080808" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="546.5" cy="143" r="2.2" fill="#FFFFFF"/><ellipse cx="546.5" cy="150.5" rx="3.2" ry="4.6" fill="#FFFFFF" stroke="#080808" stroke-width="1.3"/>
      <circle cx="609.5" cy="143" r="2.2" fill="#FFFFFF"/><ellipse cx="609.5" cy="150.5" rx="3.2" ry="4.6" fill="#FFFFFF" stroke="#080808" stroke-width="1.3"/>
      <path d="M551,129 C551,102 605,102 605,129 C605,152 592,164 578,164 C564,164 551,152 551,129 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.6"/>
      <path d="M545,138 C544,108 560,94 579,95 C598,96 611,109 610,138 L604,135 C602,121 593,114 582,110 C577,108 574,106 572,103 C566,112 557,118 552,130 Z" fill="#080808"/>
      <path d="M560,121.5 Q566.5,117 572.5,120.5 M583.5,120.5 Q589.5,117 596,121.5" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="568" cy="131" rx="3.2" ry="4.4" fill="#080808"/>
      <ellipse cx="588" cy="131" rx="3.2" ry="4.4" fill="#080808"/>
      <path d="M565,128.5 L561,126 M591,128.5 L595,126" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M578,132 L577.2,138.5 Q577.2,140.5 580.2,140" fill="none" stroke="#080808" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M567.5,145.5 Q578,148 588.5,145.5 C586.8,154.8 582.8,156.8 578,156.8 C573.2,156.8 569.2,154.8 567.5,145.5 Z" fill="#FFFFFF" stroke="#080808" stroke-width="2.8" stroke-linejoin="round"/>
    </g>
    <g class="c7-judge" style="animation-delay:0.24s">
      <!-- Judge 4: Male — Natural sculpted side parting, big toothy grin, seamless ears, tuxedo & bow tie -->
      <path d="M696,242 L702,187 C706,170 725,164 758,164 C780,164 792,168 800,181 L809,148 L826,148 L824,194 C823,206 812,211 798,209 L798,242 Z" fill="#080808"/>
      <line x1="810" y1="157" x2="824" y2="157" stroke="#FFFFFF" stroke-width="3.2"/>
      <path d="M739,164 L758,213 L777,164 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
      <path d="M748,152 L748,167 L758,173 L768,167 L768,152 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="741,164 748,164 756,173 743,178" fill="#FFFFFF" stroke="#080808" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="775,164 768,164 760,173 773,178" fill="#FFFFFF" stroke="#080808" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M744,173 L758,179 L744,186 Z M772,173 L758,179 L772,186 Z" fill="#080808" stroke="#080808" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="755" y="176" width="6" height="6.5" rx="2" fill="#080808"/>
      <path d="M731,119 C731,95 785,95 785,119 L785,124 C792,123 795,130 793,137 C792,142 787,144 783,142 C781,155 771,163 758,163 C745,163 735,155 733,142 C729,144 724,142 723,137 C721,130 724,123 731,124 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M727,130 Q730,133 728,137 M789,130 Q786,133 788,137" fill="none" stroke="#080808" stroke-width="2" stroke-linecap="round"/>
      <path d="M730,127 C727,113 728,97 737,91 C740,89 744,90 745,95 C749,88 761,84 773,88 C784,91 789,102 788,116 L786,127 L781,127 L780,111 C776,103 761,101 747,106 L745,99 L741,107 C737,110 735,114 734,120 L734,127 Z" fill="#080808"/>
      <path d="M740,117.5 Q746,113.5 752,117 M764,117 Q770,113.5 776,117.5" fill="none" stroke="#080808" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="747.5" cy="127.5" rx="3.2" ry="4.5" fill="#080808"/>
      <ellipse cx="768.5" cy="127.5" rx="3.2" ry="4.5" fill="#080808"/>
      <path d="M757.5,126.5 L756.5,136 Q756.5,138.5 760.5,138" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M742.5,142.5 Q758,146 773.5,142.5 C771.5,155 765.5,157.8 758,157.8 C750.5,157.8 744.5,155 742.5,142.5 Z" fill="#FFFFFF" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
    </g>
    <g class="c7-paddle" style="animation-delay:0s;transform-box:view-box;transform-origin:256px 154px">
      <rect x="251" y="110" width="10" height="58" rx="4" fill="#080808" stroke="#FFFFFF" stroke-width="2.8"/>
      <circle cx="256" cy="76" r="42" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <circle cx="256" cy="76" r="33" fill="none" stroke="#FFD200" stroke-width="6"/>
      <path d="M240,58 L272,58 L272,67 L253,96 L241,96 L260,68 L240,68 Z" fill="#080808"/>
      <rect x="247" y="140" width="19" height="22" rx="8" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>
      <ellipse cx="247" cy="149" rx="5.5" ry="4" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M253,146 L264,146 M253,151.5 L264,151.5 M253,157 L263,157" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
    </g>
    <g class="c7-paddle" style="animation-delay:-0.13s;transform-box:view-box;transform-origin:438px 148px">
      <rect x="433" y="104" width="10" height="58" rx="4" fill="#080808" stroke="#FFFFFF" stroke-width="2.8"/>
      <circle cx="438" cy="70" r="42" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <circle cx="438" cy="70" r="33" fill="none" stroke="#FFD200" stroke-width="6"/>
      <path d="M422,52 L454,52 L454,61 L435,90 L423,90 L442,62 L422,62 Z" fill="#080808"/>
      <rect x="429" y="134" width="19" height="22" rx="8" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>
      <ellipse cx="429" cy="143" rx="5.5" ry="4" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M435,140 L446,140 M435,145.5 L446,145.5 M435,151 L445,151" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
    </g>
    <g class="c7-paddle" style="animation-delay:-0.26s;transform-box:view-box;transform-origin:636px 144px">
      <rect x="631" y="100" width="10" height="58" rx="4" fill="#080808" stroke="#FFFFFF" stroke-width="2.8"/>
      <circle cx="636" cy="68" r="42" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <circle cx="636" cy="68" r="33" fill="none" stroke="#FFD200" stroke-width="6"/>
      <path d="M620,50 L652,50 L652,59 L633,88 L621,88 L640,60 L620,60 Z" fill="#080808"/>
      <rect x="627" y="130" width="19" height="22" rx="8" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>
      <ellipse cx="627" cy="139" rx="5.5" ry="4" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M633,136 L644,136 M633,141.5 L644,141.5 M633,147 L643,147" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
    </g>
    <g class="c7-paddle" style="animation-delay:-0.39s;transform-box:view-box;transform-origin:818px 148px">
      <rect x="813" y="104" width="10" height="58" rx="4" fill="#080808" stroke="#FFFFFF" stroke-width="2.8"/>
      <circle cx="818" cy="70" r="42" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <circle cx="818" cy="70" r="33" fill="none" stroke="#FFD200" stroke-width="6"/>
      <path d="M802,52 L834,52 L834,61 L815,90 L803,90 L822,62 L802,62 Z" fill="#080808"/>
      <rect x="809" y="134" width="19" height="22" rx="8" fill="#FFFFFF" stroke="#080808" stroke-width="3.4"/>
      <ellipse cx="809" cy="143" rx="5.5" ry="4" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M815,140 L826,140 M815,145.5 L826,145.5 M815,151 L825,151" stroke="#080808" stroke-width="2.3" stroke-linecap="round"/>
    </g>` +
    atomicStar({ cx: 135, cy: 60, r: 19, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c7-star', style: 'transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 538, cy: 38, r: 21, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c7-star', style: 'animation-delay:-0.25s;transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 882, cy: 62, r: 18, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c7-star', style: 'animation-delay:-0.4s;transform-box:fill-box;transform-origin:center' }) +
    vintageNote({ x: 342, y: 42, scale: 0.78, cls: 'c7-star', style: 'animation-delay:-0.15s;transform-box:view-box;transform-origin:342px 42px' }) +
    vintageNote({ x: 722, y: 42, scale: 0.78, cls: 'c7-star', style: 'animation-delay:-0.35s;transform-box:view-box;transform-origin:722px 42px' }) +
    `<rect x="-420" y="230" width="1800" height="82" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <rect x="-420" y="244" width="1800" height="10" fill="#FFD200"/>
    <circle cx="150" cy="264" r="5" class="c7-bulb-a" fill="#FFFFFF"/><circle cx="240" cy="264" r="5" class="c7-bulb-b" fill="#FFD200"/>
    <circle cx="330" cy="264" r="5" class="c7-bulb-a" fill="#FFFFFF"/><circle cx="420" cy="264" r="5" class="c7-bulb-b" fill="#FFD200"/>
    <circle cx="510" cy="264" r="5" class="c7-bulb-a" fill="#FFFFFF"/><circle cx="600" cy="264" r="5" class="c7-bulb-b" fill="#FFD200"/>
    <circle cx="690" cy="264" r="5" class="c7-bulb-a" fill="#FFFFFF"/><circle cx="780" cy="264" r="5" class="c7-bulb-b" fill="#FFD200"/>`
    ),

    8: buildSvg(`
      @keyframes c8-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c8-sun{animation:c8-sun 3.4s linear infinite}
      @keyframes c8-wobble{0%{transform:skewX(-14deg) scale(1.09,0.89)} 50%{transform:skewX(0deg) scale(0.93,1.11)} 100%{transform:skewX(14deg) scale(1.09,0.89)}}
      .c8-wobble{animation:c8-wobble 0.42s ease-in-out infinite alternate}
      @keyframes c8-cream{0%{transform:translateX(-11px) rotate(-11deg)} 50%{transform:translateX(0px) translateY(-4px) rotate(0deg)} 100%{transform:translateX(11px) rotate(11deg)}}
      .c8-cream{animation:c8-cream 0.42s -0.1s ease-in-out infinite alternate}
      @keyframes c8-cherry{0%{transform:translateX(-8px) rotate(-12deg)} 50%{transform:translateX(0px) translateY(-3px) rotate(0deg)} 100%{transform:translateX(8px) rotate(12deg)}}
      .c8-cherry{animation:c8-cherry 0.42s -0.18s ease-in-out infinite alternate}
      @keyframes c8-arc{0%{opacity:0.2;transform:scale(0.8)} 100%{opacity:1;transform:scale(1.18)}}
      .c8-arc{animation:c8-arc 0.21s ease-in-out infinite alternate}
    `,
    halftonePattern('c8-ht', { spacing: 12, r: 3.3, fill: '#080808', opacity: 0.24, angle: 25 }),
    `<polygon points="-420,0 260,0 160,300 -420,300" fill="url(#c8-ht)"/>
    <polygon points="700,0 1380,0 1380,300 800,300" fill="url(#c8-ht)"/>` +
    sunburstRays({ cx: 480, cy: 170, count: 16, r: 840, color: '#FFFFFF', opacity: 0.24, cls: 'c8-sun', style: 'transform-box:view-box;transform-origin:480px 170px' }) +
    `<ellipse cx="494" cy="238" rx="166" ry="42" fill="url(#c8-ht)"/>
    <ellipse cx="480" cy="226" rx="164" ry="42" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14"/>
    <ellipse cx="480" cy="226" rx="164" ry="42" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
    <ellipse cx="480" cy="222" rx="120" ry="24" fill="url(#c8-ht)" stroke="#080808" stroke-width="4"/>
    <g class="c8-wobble" style="transform-box:view-box;transform-origin:480px 218px">
      <path d="M374,214 C372,160 398,104 434,98 L526,98 C562,104 588,160 586,214 Q568,226 550,214 Q532,226 514,214 Q496,226 480,214 Q464,226 446,214 Q428,226 410,214 Q392,226 374,214 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M374,214 C372,160 398,104 434,98 L526,98 C562,104 588,160 586,214 Q568,226 550,214 Q532,226 514,214 Q496,226 480,214 Q464,226 446,214 Q428,226 410,214 Q392,226 374,214 Z" fill="#080808" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
      <path d="M400,196 C400,156 415,118 434,110" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M444,200 C444,158 450,122 458,108 M480,202 L480,108 M516,200 C516,158 510,122 502,108" fill="none" stroke="#FFD200" stroke-width="5.5" stroke-linecap="round"/>
      <g class="c8-cream" style="transform-box:view-box;transform-origin:480px 98px">
        <path d="M444,102 C438,82 460,74 480,76 C500,74 522,82 516,102 Q480,112 444,102 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.5" stroke-linejoin="round"/>
        <g class="c8-cherry" style="transform-box:view-box;transform-origin:480px 76px">
          <circle cx="480" cy="64" r="14.5" fill="#FFD200" stroke="#080808" stroke-width="4.5"/>
          <circle cx="475" cy="59" r="4.2" fill="#FFFFFF"/>
          <path d="M480,50 Q488,32 504,35" fill="none" stroke="#080808" stroke-width="4.5" stroke-linecap="round"/>
        </g>
      </g>
    </g>
    <path d="M342,122 Q320,156 342,190 M322,134 Q304,156 322,178" class="c8-arc" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:view-box;transform-origin:332px 156px"/>
    <path d="M618,122 Q640,156 618,190 M638,134 Q656,156 638,178" class="c8-arc" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:view-box;transform-origin:628px 156px"/>`
    ),

    9: buildSvg(`
      @keyframes c9-ecg{0%{stroke-dashoffset:0} 100%{stroke-dashoffset:-120}}
      .c9-ecg{animation:c9-ecg 1s linear infinite}
      @keyframes c9-steth{0%,60%{transform:scale(0.94)} 20%{transform:scale(1.22)} 35%{transform:scale(1.0)} 48%{transform:scale(1.26)} 100%{transform:scale(0.94)}}
      .c9-steth{animation:c9-steth 0.9s ease-out infinite}
      @keyframes c9-ring{0%{opacity:0;transform:scale(0.7)} 25%{opacity:0.95;transform:scale(1.1)} 65%{opacity:0;transform:scale(1.65)} 100%{opacity:0}}
      .c9-ring{animation:c9-ring 0.9s ease-out infinite}
      @keyframes c9-cross{0%{transform:translateY(-6px) rotate(-4deg)} 100%{transform:translateY(7px) rotate(4deg)}}
      .c9-cross{animation:c9-cross 0.52s ease-in-out infinite alternate}
      @keyframes c9-head{0%{transform:rotate(-2.5deg)} 100%{transform:rotate(2.5deg)}}
      .c9-head{animation:c9-head 0.45s ease-in-out infinite alternate}
      @keyframes c9-glint{0%,30%{transform:translateX(-30px)} 55%,100%{transform:translateX(35px)}}
      .c9-glint{animation:c9-glint 1.8s ease-in-out infinite}
    `,
    halftonePattern('c9-ht', { spacing: 12, r: 3.0, fill: '#080808', opacity: 0.2, angle: 22 }) +
    `<clipPath id="c9-lens-l"><circle cx="458" cy="116" r="12"/></clipPath><clipPath id="c9-lens-r"><circle cx="502" cy="116" r="12"/></clipPath>`,
    `<polygon points="-420,0 200,0 130,300 -420,300" fill="url(#c9-ht)"/>
    <polygon points="760,0 1380,0 1380,300 830,300" fill="url(#c9-ht)"/>
    <path d="M-420,162 L180,162 L205,162 L222,134 L240,192 L258,92 L276,208 L294,146 L312,162 L660,162 L685,162 L702,134 L720,192 L738,92 L756,208 L774,146 L792,162 L1380,162" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linejoin="round"/>
    <path d="M-420,162 L180,162 L205,162 L222,134 L240,192 L258,92 L276,208 L294,146 L312,162 L660,162 L685,162 L702,134 L720,192 L738,92 L756,208 L774,146 L792,162 L1380,162" class="c9-ecg" fill="none" stroke="#080808" stroke-width="5.5" stroke-linejoin="round" stroke-dasharray="90 30"/>
    <g class="c9-cross" style="transform-box:view-box;transform-origin:235px 148px">
      <circle cx="243" cy="156" r="44" fill="url(#c9-ht)"/>
      <circle cx="235" cy="148" r="44" fill="#FFFFFF" stroke="#080808" stroke-width="6.5"/>
      <path d="M223,120 L247,120 L247,136 L263,136 L263,160 L247,160 L247,176 L223,176 L223,160 L207,160 L207,136 L223,136 Z" fill="#FFD200" stroke="#080808" stroke-width="4.5" stroke-linejoin="round"/>
    </g>
    <path d="M352,292 C356,210 396,174 480,174 C564,174 604,210 608,292 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
    <path d="M352,292 C356,210 396,174 480,174 C564,174 604,210 608,292 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M540,180 C584,196 602,232 606,292 L572,292 C570,242 558,204 540,180 Z" fill="url(#c9-ht)"/>
    <polygon points="444,176 480,256 516,176" fill="#080808"/>
    <polygon points="471,192 489,192 493,242 480,256 467,242" fill="#FFD200"/>
    <polygon points="444,176 420,218 456,246" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="516,176 540,218 504,246" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>
    <path d="M432,182 C422,226 440,258 480,258 C520,258 538,226 528,182" fill="none" stroke="#080808" stroke-width="9" stroke-linecap="round"/>
    <path d="M524,236 C576,246 618,222 632,174" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/>
    <path d="M524,236 C576,246 618,222 632,174" fill="none" stroke="#080808" stroke-width="8" stroke-linecap="round"/>
    <circle cx="636" cy="158" r="28" class="c9-ring" fill="none" stroke="#FFFFFF" stroke-width="5" style="transform-box:view-box;transform-origin:636px 158px"/>
    <g class="c9-steth" style="transform-box:view-box;transform-origin:636px 158px">
      <circle cx="636" cy="158" r="24" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <circle cx="636" cy="158" r="12" fill="#FFD200" stroke="#080808" stroke-width="3.5"/>
    </g>
    <g class="c9-head" style="transform-box:view-box;transform-origin:480px 164px">
      <circle cx="480" cy="112" r="54" fill="#FFFFFF" stroke="#080808" stroke-width="6.5"/>
      <path d="M426,104 C426,56 534,56 534,104 C514,82 446,82 426,104 Z" fill="#080808"/>
      <circle cx="458" cy="116" r="14" fill="#FFD200" stroke="#080808" stroke-width="4.5"/>
      <circle cx="502" cy="116" r="14" fill="#FFD200" stroke="#080808" stroke-width="4.5"/>
      <g clip-path="url(#c9-lens-l)"><rect x="444" y="100" width="9" height="34" class="c9-glint" fill="#FFFFFF" opacity="0.6" transform="rotate(22 458 116)"/></g>
      <g clip-path="url(#c9-lens-r)"><rect x="488" y="100" width="9" height="34" class="c9-glint" fill="#FFFFFF" opacity="0.6" transform="rotate(22 502 116)"/></g>
      <line x1="472" y1="116" x2="488" y2="116" stroke="#080808" stroke-width="4.5"/>
      <circle cx="458" cy="116" r="5" fill="#080808"/><circle cx="502" cy="116" r="5" fill="#080808"/>
      <path d="M442,96 Q456,88 470,97 M490,97 Q504,88 518,96" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round"/>
      <path d="M452,140 C460,130 474,132 480,140 C486,132 500,130 508,140 C500,148 486,144 480,140 C474,144 460,148 452,140 Z" fill="#080808"/>
      <path d="M466,149 Q480,159 494,149" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      <rect x="424" y="70" width="112" height="14" rx="5" fill="#080808"/>
      <circle cx="516" cy="64" r="24" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
      <circle cx="516" cy="64" r="14" fill="#FFD200" stroke="#080808" stroke-width="3"/>
      <circle cx="516" cy="64" r="4" fill="#080808"/>
    </g>`
    ),

    10: buildSvg(`
      @keyframes c10-pol{0%{transform:translate(-5px,2px) rotate(-6deg)} 100%{transform:translate(5px,-2px) rotate(6deg)}}
      .c10-pol{animation:c10-pol 0.2s ease-in-out infinite alternate}
      @keyframes c10-sweat{0%{opacity:0;transform:translateY(0px) scale(0.7)} 35%{opacity:1;transform:translateY(-7px) scale(1.08)} 100%{opacity:0;transform:translateY(-20px) scale(0.8)}}
      .c10-sweat{animation:c10-sweat 0.6s ease-out infinite}
      @keyframes c10-fly-r{0%{opacity:0;transform:translate(320px,-48px) rotate(0deg) scale(1)} 10%{opacity:1} 90%{opacity:1;transform:translate(0px,0px) rotate(-260deg) scale(1.18)} 100%{opacity:0;transform:translate(-8px,4px) scale(0.35)}}
      .c10-fly-r{animation:c10-fly-r 0.44s ease-in both}
      @keyframes c10-fly-l{0%{opacity:0;transform:translate(-320px,-38px) rotate(0deg) scale(1)} 10%{opacity:1} 90%{opacity:1;transform:translate(0px,0px) rotate(260deg) scale(1.18)} 100%{opacity:0;transform:translate(8px,4px) scale(0.35)}}
      .c10-fly-l{animation:c10-fly-l 0.44s ease-in both}
      @keyframes c10-pop{0%{opacity:0;transform:scale(0)} 62%{opacity:1;transform:scale(1.26)} 100%{opacity:1;transform:scale(1)}}
      .c10-pop{animation:c10-pop 0.24s ease-out both}
    `,
    halftonePattern('c10-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.23, angle: 24 }) +
    `<g id="c10-tom"><circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="6"/><circle cx="0" cy="0" r="16" fill="#FFD200" stroke="#080808" stroke-width="4"/><path d="M-8,-15 L-2,-11 L2,-20 L3,-11 L10,-14 L3,-8 L-3,-9 Z" fill="#080808"/><path d="M-9,-4 A9,9 0 0,1 -2,-10" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/></g>`,
    `<polygon points="-420,0 200,0 130,300 -420,300" fill="url(#c10-ht)"/>
    <polygon points="750,0 1380,0 1380,300 820,300" fill="url(#c10-ht)"/>
    <g stroke="#080808" stroke-width="4" opacity="0.28"><line x1="150" y1="180" x2="150" y2="300"/><line x1="176" y1="180" x2="176" y2="300"/><line x1="202" y1="180" x2="202" y2="300"/><line x1="130" y1="205" x2="230" y2="205"/></g>
    <rect x="256" y="26" width="196" height="272" rx="4" fill="url(#c10-ht)"/>
    <rect x="242" y="16" width="196" height="272" rx="4" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
    <rect x="242" y="16" width="196" height="272" rx="4" fill="#080808"/>
    <path d="M260,84 A80,54 0 0,1 420,84 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
    <path d="M340,84 L288,44 M340,84 L340,30 M340,84 L392,44" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M310,104 L320,97 L320,134 M312,134 L328,134" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="338" y="97" width="22" height="37" rx="11" fill="none" stroke="#FFFFFF" stroke-width="6"/>
    <rect x="262" y="150" width="62" height="42" rx="2" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <rect x="356" y="150" width="62" height="42" rx="2" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <rect x="262" y="212" width="62" height="62" rx="2" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <rect x="356" y="212" width="62" height="62" rx="2" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <circle cx="340" cy="166" r="9.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2.5"/>
    <rect x="316" y="194" width="48" height="12" rx="2" fill="#FFD200" stroke="#FFFFFF" stroke-width="2.5"/>
    <g class="c10-pol" style="transform-box:view-box;transform-origin:575px 190px">
      <path d="M516,184 C520,142 544,132 575,132 C606,132 630,142 634,184 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M516,184 C520,142 544,132 575,132 C606,132 630,142 634,184 Z" fill="#080808"/>
      <polygon points="558,134 575,172 592,134" fill="#FFFFFF"/>
      <polygon points="570,140 580,140 582,170 575,178 568,170" fill="#FFD200"/>
      <circle cx="575" cy="96" r="31" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10"/>
      <circle cx="575" cy="96" r="31" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
      <path d="M542,90 C540,56 584,48 608,68 C618,76 606,90 594,84 C578,76 554,80 542,90 Z" fill="#080808"/>
      <path d="M548,79 Q560,72 570,80 M580,80 Q592,72 602,79" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>` +
      pieEye({ cx: 561, cy: 95, r: 5.5, dir: 'right' }) +
      pieEye({ cx: 589, cy: 95, r: 5.5, dir: 'left' }) +
      `<path d="M562,108 Q575,103 588,108 C588,122 562,122 562,108 Z" fill="#080808"/>
      <rect x="567" y="109" width="16" height="4" fill="#FFFFFF"/>
      <circle cx="516" cy="162" r="11" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>` +
      sweatDrop({ x: 618, y: 66, scale: 0.9, cls: 'c10-sweat', style: 'transform-box:view-box;transform-origin:618px 66px' }) +
    `</g>
    <path d="M508,174 L642,174 L632,286 L518,286 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
    <path d="M508,174 L642,174 L632,286 L518,286 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
    <polygon points="596,174 642,174 632,286 588,286" fill="url(#c10-ht)"/>
    <path d="M496,166 L654,166 L646,184 L504,184 Z" fill="#080808" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="575" cy="226" r="19" fill="#FFD200" stroke="#080808" stroke-width="4.5"/>
    <path d="M536,166 Q544,142 556,140 M614,166 Q606,142 594,140" fill="none" stroke="#080808" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="558" cy="140" r="6" fill="#080808"/><circle cx="592" cy="140" r="6" fill="#080808"/>
    <g class="c10-fly-r" style="animation-delay:0s;transform-box:view-box;transform-origin:582px 98px"><use href="#c10-tom" transform="translate(582,98)"/></g>
    <g class="c10-fly-r" style="animation-delay:0.24s;transform-box:view-box;transform-origin:564px 198px"><use href="#c10-tom" transform="translate(564,198)"/></g>
    <g class="c10-fly-l" style="animation-delay:0.48s;transform-box:view-box;transform-origin:398px 124px"><use href="#c10-tom" transform="translate(398,124)"/></g>
    <g class="c10-fly-r" style="animation-delay:0.72s;transform-box:view-box;transform-origin:558px 72px"><use href="#c10-tom" transform="translate(558,72)"/></g>
    <g class="c10-fly-l" style="animation-delay:0.96s;transform-box:view-box;transform-origin:292px 174px"><use href="#c10-tom" transform="translate(292,174)"/></g>
    <g class="c10-fly-r" style="animation-delay:1.20s;transform-box:view-box;transform-origin:604px 232px"><use href="#c10-tom" transform="translate(604,232)"/></g>
    <g class="c10-fly-l" style="animation-delay:1.44s;transform-box:view-box;transform-origin:342px 62px"><use href="#c10-tom" transform="translate(342,62)"/></g>
    <g class="c10-fly-r" style="animation-delay:1.68s;transform-box:view-box;transform-origin:532px 152px"><use href="#c10-tom" transform="translate(532,152)"/></g>
    <g class="c10-pop" style="animation-delay:0.40s;transform-box:view-box;transform-origin:582px 98px"><path d="M562,92 C558,76 574,72 582,82 C594,70 608,82 598,96 C612,102 606,118 592,114 C594,128 578,130 574,116 C562,124 552,112 560,102 C550,98 552,88 562,92 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M562,92 C558,76 574,72 582,82 C594,70 608,82 598,96 C612,102 606,118 592,114 C594,128 578,130 574,116 C562,124 552,112 560,102 C550,98 552,88 562,92 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/><circle cx="574" cy="92" r="4" fill="#FFFFFF"/></g>
    <g class="c10-pop" style="animation-delay:0.64s;transform-box:view-box;transform-origin:564px 198px"><path d="M542,190 C536,172 554,166 564,178 C578,164 596,176 584,194 C600,202 594,220 576,216 C578,232 560,234 556,218 C542,226 530,214 540,202 C528,196 532,184 542,190 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M542,190 C536,172 554,166 564,178 C578,164 596,176 584,194 C600,202 594,220 576,216 C578,232 560,234 556,218 C542,226 530,214 540,202 C528,196 532,184 542,190 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/><circle cx="556" cy="190" r="4.5" fill="#FFFFFF"/></g>
    <g class="c10-pop" style="animation-delay:0.88s;transform-box:view-box;transform-origin:398px 124px"><path d="M378,116 C372,98 390,94 400,104 C414,90 430,104 418,120 C434,128 428,146 410,142 C412,158 394,160 390,144 C376,152 366,140 376,128 C364,122 368,112 378,116 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M378,116 C372,98 390,94 400,104 C414,90 430,104 418,120 C434,128 428,146 410,142 C412,158 394,160 390,144 C376,152 366,140 376,128 C364,122 368,112 378,116 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/><circle cx="390" cy="116" r="4.5" fill="#FFFFFF"/></g>
    <g class="c10-pop" style="animation-delay:1.12s;transform-box:view-box;transform-origin:558px 72px"><path d="M540,66 C536,52 550,48 558,56 C568,46 582,56 572,70 C584,76 578,90 566,86 C568,98 554,100 550,88 C540,94 532,84 538,74 C530,70 532,62 540,66 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M540,66 C536,52 550,48 558,56 C568,46 582,56 572,70 C584,76 578,90 566,86 C568,98 554,100 550,88 C540,94 532,84 538,74 C530,70 532,62 540,66 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="c10-pop" style="animation-delay:1.36s;transform-box:view-box;transform-origin:292px 174px"><path d="M272,166 C266,150 284,144 294,154 C308,142 324,154 312,170 C328,178 322,194 304,190 C306,204 290,206 286,192 C272,200 262,188 272,176 C260,170 264,162 272,166 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M272,166 C266,150 284,144 294,154 C308,142 324,154 312,170 C328,178 322,194 304,190 C306,204 290,206 286,192 C272,200 262,188 272,176 C260,170 264,162 272,166 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="c10-pop" style="animation-delay:1.60s;transform-box:view-box;transform-origin:604px 232px"><path d="M584,224 C578,208 596,202 606,212 C620,200 636,212 624,228 C640,236 634,252 616,248 C618,262 602,264 598,250 C584,258 574,246 584,234 C572,228 576,220 584,224 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M584,224 C578,208 596,202 606,212 C620,200 636,212 624,228 C640,236 634,252 616,248 C618,262 602,264 598,250 C584,258 574,246 584,234 C572,228 576,220 584,224 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="c10-pop" style="animation-delay:1.84s;transform-box:view-box;transform-origin:342px 62px"><path d="M324,56 C320,42 334,38 342,46 C352,36 366,46 356,60 C368,66 362,80 350,76 C352,88 338,90 334,78 C324,84 316,74 322,64 C314,60 316,52 324,56 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M324,56 C320,42 334,38 342,46 C352,36 366,46 356,60 C368,66 362,80 350,76 C352,88 338,90 334,78 C324,84 316,74 322,64 C314,60 316,52 324,56 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="c10-pop" style="animation-delay:2.08s;transform-box:view-box;transform-origin:532px 152px"><path d="M514,146 C510,132 524,128 532,136 C542,126 556,136 546,150 C558,156 552,170 540,166 C542,178 528,180 524,168 C514,174 506,164 512,154 C504,150 506,142 514,146 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/><path d="M514,146 C510,132 524,128 532,136 C542,126 556,136 546,150 C558,156 552,170 540,166 C542,178 528,180 524,168 C514,174 506,164 512,154 C504,150 506,142 514,146 Z" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/></g>`
    ),

    11: buildSvg(`
      @keyframes c11-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c11-sun{animation:c11-sun 3.4s linear infinite}
      @keyframes c11-kick-l{0%{transform:rotate(-10deg)} 100%{transform:rotate(60deg)}}
      .c11-kick-l{animation:c11-kick-l 0.36s cubic-bezier(0.3,0.9,0.35,1.12) infinite alternate}
      @keyframes c11-kick-r{0%{transform:rotate(-60deg)} 100%{transform:rotate(10deg)}}
      .c11-kick-r{animation:c11-kick-r 0.36s cubic-bezier(0.3,0.9,0.35,1.12) infinite alternate}
      @keyframes c11-skirt{0%{transform:translateY(-4px) scaleX(0.97)} 100%{transform:translateY(5px) scaleX(1.04)}}
      .c11-skirt{animation:c11-skirt 0.18s ease-in-out infinite alternate}
    `,
    halftonePattern('c11-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.24, angle: 18 }),
    sunburstRays({ cx: 480, cy: 20, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c11-sun', style: 'transform-box:view-box;transform-origin:480px 20px' }) +
    `<polygon points="-420,0 240,0 160,300 -420,300" fill="url(#c11-ht)"/>
    <polygon points="720,0 1380,0 1380,300 800,300" fill="url(#c11-ht)"/>
    <polygon points="480,0 150,300 340,300" fill="#FFFFFF" opacity="0.26"/>
    <polygon points="480,0 620,300 810,300" fill="#FFFFFF" opacity="0.26"/>
    <g class="c11-kick-l" style="transform-box:view-box;transform-origin:435px 52px">
      <path d="M292,174 Q324,228 390,252" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" opacity="0.9"/>
      <path d="M276,196 Q306,238 358,260" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" opacity="0.6"/>
      <path d="M402,42 C398,96 404,132 414,162 C418,182 414,204 422,228 L448,224 C446,196 456,174 452,150 C448,118 456,82 454,42 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M438,44 C440,84 434,118 438,150 C442,174 434,196 436,224 L448,224 C446,196 456,174 452,150 C448,118 456,82 454,42 Z" fill="url(#c11-ht)"/>
      <path d="M400,98 Q428,108 456,98" fill="none" stroke="#FFD200" stroke-width="7.5" stroke-linecap="round"/>
      <circle cx="404" cy="100" r="6" fill="#080808" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M416,216 L454,210 L466,246 L498,256 C506,260 502,268 486,268 L428,268 L426,282 L412,282 L416,244 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>` +
      sparkle4({ cx: 518, cy: 248, r: 17, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 2.8 }) +
    `</g>
    <g class="c11-kick-r" style="transform-box:view-box;transform-origin:525px 52px">
      <path d="M668,174 Q636,228 570,252" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" opacity="0.9"/>
      <path d="M684,196 Q654,238 602,260" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" opacity="0.6"/>
      <path d="M558,42 C562,96 556,132 546,162 C542,182 546,204 538,228 L512,224 C514,196 504,174 508,150 C512,118 504,82 506,42 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M522,44 C520,84 526,118 522,150 C518,174 526,196 524,224 L512,224 C514,196 504,174 508,150 C512,118 504,82 506,42 Z" fill="url(#c11-ht)"/>
      <path d="M504,98 Q532,108 560,98" fill="none" stroke="#FFD200" stroke-width="7.5" stroke-linecap="round"/>
      <circle cx="556" cy="100" r="6" fill="#080808" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M544,216 L506,210 L494,246 L462,256 C454,260 458,268 474,268 L532,268 L534,282 L548,282 L544,244 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>` +
      sparkle4({ cx: 442, cy: 248, r: 17, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 2.8 }) +
    `</g>
    <g class="c11-skirt" style="transform-box:fill-box;transform-origin:center">
      <path d="M310,-6 L650,-6 L622,56 Q586,78 552,52 Q516,78 480,52 Q444,78 408,52 Q374,78 338,56 Z" fill="#080808" stroke="#FFFFFF" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M332,24 Q378,42 426,24 Q480,42 534,24 Q582,42 628,24" fill="none" stroke="#FFD200" stroke-width="6" stroke-linecap="round"/>
    </g>`
    ),

    12: buildSvg(`
      @keyframes c12-box{0%{transform:translateY(-22px) scale(0.95,1.06)} 14%{transform:translateY(6px) scale(1.04,0.95)} 22%,100%{transform:translateY(0) scale(1)}}
      .c12-box{animation:c12-box 2.6s cubic-bezier(0.22,1,0.36,1) 1 forwards}
      @keyframes c12-lid{0%,12%{transform:translateY(0px) scaleY(1)} 28%{transform:translateY(-48px) scaleY(0.2)} 40%,100%{transform:translateY(-94px) scaleY(-0.85)}}
      .c12-lid{animation:c12-lid 2.6s cubic-bezier(0.22,1,0.36,1) 1 forwards}
      @keyframes c12-rays{0%,22%{opacity:0;transform:scale(0.4)} 36%,100%{opacity:1;transform:scale(1)}}
      .c12-rays{animation:c12-rays 2.6s ease-out 1 both}
      @keyframes c12-steam{0%{opacity:0.25;transform:translateY(8px) scaleY(0.9)} 100%{opacity:0.95;transform:translateY(-12px) scaleY(1.12)}}
      .c12-steam{animation:c12-steam 0.58s 0.55s ease-in-out infinite alternate both}
      @keyframes c12-sparkle{0%{opacity:0.25;transform:scale(0.55) rotate(-10deg)} 100%{opacity:1;transform:scale(1.24) rotate(12deg)}}
      .c12-sparkle{animation:c12-sparkle 0.44s 0.55s ease-in-out infinite alternate both}
    `,
    halftonePattern('c12-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 22 }),
    `<polygon points="-420,0 240,0 140,300 -420,300" fill="url(#c12-ht)"/>
    <polygon points="720,0 1380,0 1380,300 820,300" fill="url(#c12-ht)"/>
    <g class="c12-rays" style="transform-box:view-box;transform-origin:480px 180px">` +
      sunburstRays({ cx: 480, cy: 185, count: 16, r: 840, color: '#FFFFFF', opacity: 0.3 }) +
    `</g>
    <g class="c12-box" style="transform-box:view-box;transform-origin:480px 260px">
      <rect x="298" y="232" width="388" height="64" fill="url(#c12-ht)"/>
      <polygon points="318,126 642,126 674,220 286,220" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <polygon points="318,126 642,126 674,220 286,220" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
      <rect x="286" y="220" width="388" height="64" fill="#080808" stroke="#080808" stroke-width="6"/>
      <rect x="293" y="227" width="374" height="50" fill="#FFFFFF"/>
      <circle cx="322" cy="242" r="7" fill="#FFD200"/><circle cx="348" cy="262" r="7" fill="#FFD200"/>
      <circle cx="374" cy="242" r="7" fill="#FFD200"/><circle cx="400" cy="262" r="7" fill="#FFD200"/>
      <circle cx="560" cy="262" r="7" fill="#FFD200"/><circle cx="586" cy="242" r="7" fill="#FFD200"/>
      <circle cx="612" cy="262" r="7" fill="#FFD200"/><circle cx="638" cy="242" r="7" fill="#FFD200"/>
      <ellipse cx="480" cy="252" rx="66" ry="21" fill="#080808"/>
      <ellipse cx="480" cy="252" rx="56" ry="15" fill="#FFD200"/>
      <path d="M440,252 Q460,244 480,252 Q500,260 520,252" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="370" cy="142" rx="26" ry="12" fill="#080808"/><ellipse cx="370" cy="142" rx="18" ry="7.5" fill="#FFD200"/><ellipse cx="370" cy="142" rx="7" ry="3.2" fill="#FFFFFF"/><path d="M352,138 Q364,130 380,132" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="444" cy="142" rx="26" ry="12" fill="#080808"/><ellipse cx="444" cy="142" rx="18" ry="7.5" fill="#FFD200"/><ellipse cx="444" cy="142" rx="7" ry="3.2" fill="#FFFFFF"/><path d="M426,138 Q438,130 454,132" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="516" cy="142" rx="26" ry="12" fill="#080808"/><ellipse cx="516" cy="142" rx="18" ry="7.5" fill="#FFD200"/><ellipse cx="516" cy="142" rx="7" ry="3.2" fill="#FFFFFF"/><path d="M498,138 Q510,130 526,132" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="590" cy="142" rx="26" ry="12" fill="#080808"/><ellipse cx="590" cy="142" rx="18" ry="7.5" fill="#FFD200"/><ellipse cx="590" cy="142" rx="7" ry="3.2" fill="#FFFFFF"/><path d="M572,138 Q584,130 600,132" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="360" cy="170" rx="28" ry="13" fill="#080808"/><ellipse cx="360" cy="170" rx="19" ry="8" fill="#FFD200"/><ellipse cx="360" cy="170" rx="7.5" ry="3.5" fill="#FFFFFF"/><path d="M340,165 Q354,157 370,159" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="440" cy="170" rx="28" ry="13" fill="#080808"/><ellipse cx="440" cy="170" rx="19" ry="8" fill="#FFD200"/><ellipse cx="440" cy="170" rx="7.5" ry="3.5" fill="#FFFFFF"/><path d="M420,165 Q434,157 450,159" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="520" cy="170" rx="28" ry="13" fill="#080808"/><ellipse cx="520" cy="170" rx="19" ry="8" fill="#FFD200"/><ellipse cx="520" cy="170" rx="7.5" ry="3.5" fill="#FFFFFF"/><path d="M500,165 Q514,157 530,159" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="600" cy="170" rx="28" ry="13" fill="#080808"/><ellipse cx="600" cy="170" rx="19" ry="8" fill="#FFD200"/><ellipse cx="600" cy="170" rx="7.5" ry="3.5" fill="#FFFFFF"/><path d="M580,165 Q594,157 610,159" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="350" cy="200" rx="30" ry="14" fill="#080808"/><ellipse cx="350" cy="200" rx="21" ry="9" fill="#FFD200"/><ellipse cx="350" cy="200" rx="8" ry="4" fill="#FFFFFF"/><path d="M329,195 Q344,186 361,188" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="436" cy="200" rx="30" ry="14" fill="#080808"/><ellipse cx="436" cy="200" rx="21" ry="9" fill="#FFD200"/><ellipse cx="436" cy="200" rx="8" ry="4" fill="#FFFFFF"/><path d="M415,195 Q430,186 447,188" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="524" cy="200" rx="30" ry="14" fill="#080808"/><ellipse cx="524" cy="200" rx="21" ry="9" fill="#FFD200"/><ellipse cx="524" cy="200" rx="8" ry="4" fill="#FFFFFF"/><path d="M503,195 Q518,186 535,188" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="610" cy="200" rx="30" ry="14" fill="#080808"/><ellipse cx="610" cy="200" rx="21" ry="9" fill="#FFD200"/><ellipse cx="610" cy="200" rx="8" ry="4" fill="#FFFFFF"/><path d="M589,195 Q604,186 621,188" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <g class="c12-lid" style="transform-box:fill-box;transform-origin:center">
        <polygon points="318,126 642,126 674,220 286,220" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
        <ellipse cx="480" cy="173" rx="62" ry="20" fill="#FFD200" stroke="#080808" stroke-width="4"/>
        <path d="M442,173 Q461,164 480,173 Q499,182 518,173" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
      </g>
    </g>
    <path d="M380,114 Q366,88 384,62 Q400,38 384,18" class="c12-steam" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center"/>
    <path d="M480,110 Q466,82 484,56 Q500,32 484,14" class="c12-steam" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center"/>
    <path d="M580,114 Q594,88 576,62 Q560,38 576,18" class="c12-steam" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center"/>` +
    atomicStar({ cx: 252, cy: 96, r: 22, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c12-sparkle', style: 'transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 708, cy: 96, r: 22, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3, cls: 'c12-sparkle', style: 'animation-delay:0.75s;transform-box:fill-box;transform-origin:center' })
    ),

    13: buildSvg(`
      @keyframes c13-arch{0%{transform:scale(0.96,1.05)} 100%{transform:scale(1.04,0.95)}}
      .c13-arch{animation:c13-arch 0.48s cubic-bezier(0.22,1,0.36,1) infinite alternate}
      @keyframes c13-tail{0%{transform:rotate(-18deg)} 100%{transform:rotate(24deg)}}
      .c13-tail{animation:c13-tail 0.32s ease-in-out infinite alternate}
      @keyframes c13-bolt{0%{opacity:1;transform:scale(1.06)} 100%{opacity:0.2;transform:scale(0.94)}}
      .c13-bolt{animation:c13-bolt 0.24s steps(2,end) infinite}
      @keyframes c13-focus{0%{transform:scale(1) rotate(0deg)} 100%{transform:scale(1.04) rotate(1.6deg)}}
      .c13-focus{animation:c13-focus 0.2s steps(2,end) infinite}
    `,
    halftonePattern('c13-ht', { spacing: 11, r: 3.3, fill: '#080808', opacity: 0.26, angle: 28 }),
    `<polygon points="-420,0 1380,0 1380,82 -420,82" fill="url(#c13-ht)"/>
    <g class="c13-focus" style="transform-box:view-box;transform-origin:495px 148px">` +
      focusLines({ cx: 495, cy: 148, count: 38, innerR: 155, outerR: 840, color: '#080808', opacity: 0.2, seed: 13, maxWidth: 10 }) +
    `</g>
    <g stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.45"><line x1="290" y1="20" x2="268" y2="62"/><line x1="390" y1="14" x2="368" y2="56"/><line x1="650" y1="20" x2="628" y2="62"/></g>
    <polygon points="210,-10 140,122 195,122 125,265 255,102 198,102" class="c13-bolt" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round" style="transform-box:fill-box;transform-origin:center"/>
    <polygon points="775,-10 705,122 760,122 690,265 820,102 763,102" class="c13-bolt" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round" style="animation-delay:-0.12s;transform-box:fill-box;transform-origin:center"/>
    <rect x="-420" y="250" width="1800" height="58" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M388,175 C332,160 302,88 342,54 C368,32 392,56 372,82" class="c13-tail" fill="none" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round" style="transform-box:view-box;transform-origin:388px 175px"/>
    <path d="M388,175 C332,160 302,88 342,54 C368,32 392,56 372,82" class="c13-tail" fill="none" stroke="#080808" stroke-width="15" stroke-linecap="round" style="transform-box:view-box;transform-origin:388px 175px"/>
    <g class="c13-arch" style="transform-box:view-box;transform-origin:480px 250px">
      <path d="M380,190 L388,140 L378,120 L402,110 L404,86 L428,92 L442,72 L462,88 L484,74 L496,96 L532,148 L544,248 L516,248 L504,186 C476,170 434,172 414,192 L404,248 L376,248 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M518,178 L576,170 L584,190 L526,204 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M506,102 L514,48 L548,78 L582,78 L616,48 L624,102 C632,138 606,166 565,166 C524,166 498,138 506,102 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M380,190 L388,140 L378,120 L402,110 L404,86 L428,92 L442,72 L462,88 L484,74 L496,96 L532,148 L544,248 L516,248 L504,186 C476,170 434,172 414,192 L404,248 L376,248 Z" fill="#080808"/>
      <path d="M486,96 L532,148 L544,248 L516,248 L504,186 L478,162 Z" fill="url(#c13-ht)"/>
      <path d="M518,178 L576,170 L584,190 L526,204 Z" fill="#080808"/>
      <path d="M506,102 L514,48 L548,78 L582,78 L616,48 L624,102 C632,138 606,166 565,166 C524,166 498,138 506,102 Z" fill="#080808"/>
      <ellipse cx="542" cy="112" rx="12.5" ry="9.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2.5"/>
      <ellipse cx="588" cy="112" rx="12.5" ry="9.5" fill="#FFD200" stroke="#FFFFFF" stroke-width="2.5"/>
      <ellipse cx="542" cy="112" rx="3.5" ry="7.5" fill="#080808"/>
      <ellipse cx="588" cy="112" rx="3.5" ry="7.5" fill="#080808"/>
      <ellipse cx="565" cy="142" rx="14" ry="8" fill="#FFFFFF"/>
      <polygon points="555,136 560,146 564,136" fill="#080808"/>
      <polygon points="566,136 570,146 575,136" fill="#080808"/>
      <line x1="584" y1="173" x2="600" y2="167" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="586" y1="182" x2="604" y2="181" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="584" y1="191" x2="600" y2="196" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="510" y1="122" x2="466" y2="114" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="510" y1="134" x2="464" y2="142" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="620" y1="122" x2="664" y2="114" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="620" y1="134" x2="666" y2="142" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    </g>`
    ),

    22: buildSvg(`
      @keyframes c22-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c22-sun{animation:c22-sun 3.2s linear infinite}
      @keyframes c22-wave-slow{0%{transform:translateX(0px)} 100%{transform:translateX(-90px)}}
      .c22-wave-slow{animation:c22-wave-slow 1.2s linear infinite}
      @keyframes c22-wave-fast{0%{transform:translateX(0px)} 100%{transform:translateX(-90px)}}
      .c22-wave-fast{animation:c22-wave-fast 0.78s linear infinite reverse}
      @keyframes c22-bob-a{0%{transform:translateY(-7px) rotate(-5deg) scale(0.98,1.03)} 100%{transform:translateY(8px) rotate(5deg) scale(1.04,0.96)}}
      .c22-bob-a{animation:c22-bob-a 0.5s ease-in-out infinite alternate}
      @keyframes c22-bob-b{0%{transform:translateY(-7px) rotate(-5deg) scale(0.98,1.03)} 100%{transform:translateY(8px) rotate(5deg) scale(1.04,0.96)}}
      .c22-bob-b{animation:c22-bob-b 0.5s -0.25s ease-in-out infinite alternate}
      @keyframes c22-wing-a{0%{transform:rotate(-13deg) scaleY(0.88)} 100%{transform:rotate(17deg) scaleY(1.07)}}
      .c22-wing-a{animation:c22-wing-a 0.27s ease-in-out infinite alternate}
      @keyframes c22-wing-b{0%{transform:rotate(-13deg) scaleY(0.88)} 100%{transform:rotate(17deg) scaleY(1.07)}}
      .c22-wing-b{animation:c22-wing-b 0.27s -0.14s ease-in-out infinite alternate}
      @keyframes c22-quack{0%,35%{opacity:0.2;transform:scale(0.8)} 100%{opacity:1;transform:scale(1.16)}}
      .c22-quack{animation:c22-quack 0.42s ease-out infinite alternate}
    `,
    halftonePattern('c22-ht-w', { spacing: 11, r: 2.8, fill: '#FFFFFF', opacity: 0.36, angle: 18 }) +
    halftonePattern('c22-ht-d', { spacing: 11, r: 2.6, fill: '#080808', opacity: 0.22, angle: 24 }),
    sunburstRays({ cx: 480, cy: 175, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c22-sun', style: 'transform-box:view-box;transform-origin:480px 175px' }) +
    comicCloud({ cx: 180, cy: 66, scale: 0.95, fill: 'url(#c22-ht-w)', stroke: '#080808', strokeWidth: 3.5 }) +
    comicCloud({ cx: 800, cy: 66, scale: 0.9, fill: 'url(#c22-ht-w)', stroke: '#080808', strokeWidth: 3.5 }) +
    `<path d="M -420 202 Q -397.5 186 -375 202 T -330 202 Q -307.5 186 -285 202 T -240 202 Q -217.5 186 -195 202 T -150 202 Q -127.5 186 -105 202 T -60 202 Q -37.5 186 -15 202 T 30 202 Q 52.5 186 75 202 T 120 202 Q 142.5 186 165 202 T 210 202 Q 232.5 186 255 202 T 300 202 Q 322.5 186 345 202 T 390 202 Q 412.5 186 435 202 T 480 202 Q 502.5 186 525 202 T 570 202 Q 592.5 186 615 202 T 660 202 Q 682.5 186 705 202 T 750 202 Q 772.5 186 795 202 T 840 202 Q 862.5 186 885 202 T 930 202 Q 952.5 186 975 202 T 1020 202 Q 1042.5 186 1065 202 T 1110 202 Q 1132.5 186 1155 202 T 1200 202 Q 1222.5 186 1245 202 T 1290 202 Q 1312.5 186 1335 202 T 1380 202 L 1380 340 L -420 340 Z" class="c22-wave-slow" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
    <g class="c22-bob-a" style="transform-box:view-box;transform-origin:350px 150px">
      <path d="M246,170 C236,138 256,118 278,132 C294,142 316,138 328,124 C316,92 334,48 380,48 C420,48 444,80 432,114 C444,136 442,176 410,198 C376,220 296,220 262,198 C250,190 248,180 246,170 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M246,170 C236,138 256,118 278,132 C294,142 316,138 328,124 C316,92 334,48 380,48 C420,48 444,80 432,114 C444,136 442,176 410,198 C376,220 296,220 262,198 C250,190 248,180 246,170 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M264,196 C302,212 378,212 414,190 C432,176 436,154 432,134 C424,166 400,186 358,192 C316,198 276,188 256,174 C254,184 258,192 264,196 Z" fill="url(#c22-ht-d)"/>
      <path d="M364,50 Q352,26 378,32 Q372,42 388,36 Q380,46 390,50" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M344,82 C346,66 362,58 378,60" fill="none" stroke="#FFD200" stroke-width="5" stroke-linecap="round"/>
      <path d="M426,100 C454,92 482,96 486,110 C488,120 454,134 422,126 C416,124 418,104 426,100 Z" fill="#FFD200" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M426,116 Q456,122 482,110" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="444" cy="106" r="2.5" fill="#080808"/>` +
      pieEye({ cx: 404, cy: 84, r: 10, dir: 'right' }) +
      `<ellipse cx="394" cy="104" rx="9" ry="5" fill="#FFD200" stroke="#080808" stroke-width="1.8"/>
      <path d="M304,158 C330,142 366,152 362,176 C358,192 334,196 322,188 C312,196 294,186 304,158 Z" class="c22-wing-a" fill="#FFD200" stroke="#080808" stroke-width="5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:332px 168px"/>
      <path d="M318,168 Q336,164 348,174" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="218" cy="124" r="10" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
      <path d="M496,92 Q508,106 496,120" class="c22-quack" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:492px 106px"/>
    </g>
    <g class="c22-bob-b" style="transform-box:view-box;transform-origin:630px 150px">
      <path d="M526,170 C516,138 536,118 558,132 C574,142 596,138 608,124 C596,92 614,48 660,48 C700,48 724,80 712,114 C724,136 722,176 690,198 C656,220 576,220 542,198 C530,190 528,180 526,170 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M526,170 C516,138 536,118 558,132 C574,142 596,138 608,124 C596,92 614,48 660,48 C700,48 724,80 712,114 C724,136 722,176 690,198 C656,220 576,220 542,198 C530,190 528,180 526,170 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M544,196 C582,212 658,212 694,190 C712,176 716,154 712,134 C704,166 680,186 638,192 C596,198 556,188 536,174 C534,184 538,192 544,196 Z" fill="url(#c22-ht-d)"/>
      <path d="M628,54 L636,30 L682,30 L688,54 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>
      <rect x="626" y="48" width="66" height="10" rx="4" fill="#080808"/>
      <path d="M706,100 C734,92 762,96 766,110 C768,120 734,134 702,126 C696,124 698,104 706,100 Z" fill="#FFD200" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M706,116 Q736,122 762,110" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="724" cy="106" r="2.5" fill="#080808"/>` +
      pieEye({ cx: 684, cy: 84, r: 10, dir: 'right' }) +
      `<ellipse cx="674" cy="104" rx="9" ry="5" fill="#FFD200" stroke="#080808" stroke-width="1.8"/>
      <path d="M584,158 C610,142 646,152 642,176 C638,192 614,196 602,188 C592,196 574,186 584,158 Z" class="c22-wing-b" fill="#FFD200" stroke="#080808" stroke-width="5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:612px 168px"/>
      <path d="M598,168 Q616,164 628,174" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="498" cy="124" r="10" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
      <path d="M778,92 Q790,106 778,120" class="c22-quack" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" style="animation-delay:-0.21s;transform-box:view-box;transform-origin:774px 106px"/>
    </g>
    <path d="M -420 236 Q -397.5 220 -375 236 T -330 236 Q -307.5 220 -285 236 T -240 236 Q -217.5 220 -195 236 T -150 236 Q -127.5 220 -105 236 T -60 236 Q -37.5 220 -15 236 T 30 236 Q 52.5 220 75 236 T 120 236 Q 142.5 220 165 236 T 210 236 Q 232.5 220 255 236 T 300 236 Q 322.5 220 345 236 T 390 236 Q 412.5 220 435 236 T 480 236 Q 502.5 220 525 236 T 570 236 Q 592.5 220 615 236 T 660 236 Q 682.5 220 705 236 T 750 236 Q 772.5 220 795 236 T 840 236 Q 862.5 220 885 236 T 930 236 Q 952.5 220 975 236 T 1020 236 Q 1042.5 220 1065 236 T 1110 236 Q 1132.5 220 1155 236 T 1200 236 Q 1222.5 220 1245 236 T 1290 236 Q 1312.5 220 1335 236 T 1380 236 L 1380 340 L -420 340 Z" class="c22-wave-fast" fill="#080808" stroke="#FFFFFF" stroke-width="4.5"/>`
    ),

    30: buildSvg(`
      @keyframes c30-d1{0%{opacity:0;transform:translateY(-200px) rotate(-20deg) scale(1.18)} 15%{opacity:1} 72%{opacity:1;transform:translateY(5px) rotate(7deg) scale(1.26,1.06)} 88%{opacity:1;transform:translateY(-7px) rotate(-4deg) scale(1.16)} 100%{opacity:1;transform:translateY(0px) rotate(-5deg) scale(1.18)}}
      .c30-d1{animation:c30-d1 1.05s ease-out 1 both}
      @keyframes c30-d2{0%{opacity:0;transform:translateY(-200px) rotate(18deg) scale(1.18)} 15%{opacity:1} 72%{opacity:1;transform:translateY(5px) rotate(-7deg) scale(1.26,1.06)} 88%{opacity:1;transform:translateY(-7px) rotate(4deg) scale(1.16)} 100%{opacity:1;transform:translateY(0px) rotate(4deg) scale(1.18)}}
      .c30-d2{animation:c30-d2 1.05s 0.34s ease-out 1 both}
      @keyframes c30-d3{0%{opacity:0;transform:translateY(-200px) rotate(-16deg) scale(1.18)} 15%{opacity:1} 72%{opacity:1;transform:translateY(5px) rotate(6deg) scale(1.26,1.06)} 88%{opacity:1;transform:translateY(-7px) rotate(-3deg) scale(1.16)} 100%{opacity:1;transform:translateY(0px) rotate(-3deg) scale(1.18)}}
      .c30-d3{animation:c30-d3 1.05s 0.68s ease-out 1 both}
      @keyframes c30-puff{0%,66%{opacity:0;transform:scale(0.3)} 78%{opacity:1;transform:scale(1.15)} 100%{opacity:0;transform:scale(1.4) translateY(-10px)}}
      .c30-puff{animation:c30-puff 1.05s ease-out 1 both}
      @keyframes c30-streak{0%{opacity:0.9;transform:translateY(-40px)} 70%{opacity:0} 100%{opacity:0}}
      .c30-streak{animation:c30-streak 1.05s ease-out 1 both}
    `,
    halftonePattern('c30-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 22 }),
    `<polygon points="-420,0 200,0 130,244 -420,244" fill="url(#c30-ht)"/>
    <polygon points="760,0 1380,0 1380,244 830,244" fill="url(#c30-ht)"/>
    <line x1="275" y1="20" x2="275" y2="120" class="c30-streak" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="476" y1="20" x2="476" y2="140" class="c30-streak" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="animation-delay:0.34s"/>
    <line x1="686" y1="20" x2="686" y2="125" class="c30-streak" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="animation-delay:0.68s"/>
    <rect x="-420" y="244" width="1800" height="70" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <g class="c30-d1" style="transform-box:view-box;transform-origin:275px 190px">
      <path d="M236,174 L246,130 M314,174 L304,130" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      <path d="M236,174 L246,130 M314,174 L304,130" fill="none" stroke="#080808" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M196,192 L222,196 C222,166 268,166 275,194 C282,166 328,166 328,196 L354,192 L352,212 L324,212 C314,226 282,226 275,210 C268,226 236,226 226,212 L198,212 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M196,192 L222,196 C222,166 268,166 275,194 C282,166 328,166 328,196 L354,192 L352,212 L324,212 C314,226 282,226 275,210 C268,226 236,226 226,212 L198,212 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="275,199 266,192 266,206" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="275,199 284,192 284,206" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
    <g class="c30-d2" style="transform-box:view-box;transform-origin:476px 218px">
      <path d="M418,186 Q476,196 534,186 L528,214 Q502,218 490,250 L462,250 Q450,218 424,214 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M418,186 Q476,196 534,186 L528,214 Q502,218 490,250 L462,250 Q450,218 424,214 Z" fill="#080808" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
      <path d="M422,193 Q476,203 530,193" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="476,200 466,193 466,207" fill="#FFD200" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="476,200 486,193 486,207" fill="#FFD200" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
    </g>
    <g class="c30-d3" style="transform-box:view-box;transform-origin:686px 202px">
      <path d="M624,158 L748,158 L760,248 L696,248 L686,214 L676,248 L612,248 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M624,158 L748,158 L760,248 L696,248 L686,214 L676,248 L612,248 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="718,158 748,158 760,248 728,248" fill="url(#c30-ht)"/>
      <rect x="624" y="158" width="124" height="16" fill="#080808"/>
      <path d="M648,198 C648,190 658,190 658,196 C658,190 668,190 668,198 C668,206 658,212 658,212 C658,212 648,206 648,198 Z" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M704,192 C704,184 714,184 714,190 C714,184 724,184 724,192 C724,200 714,206 714,206 C714,206 704,200 704,192 Z" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M632,226 C632,218 642,218 642,224 C642,218 652,218 652,226 C652,234 642,240 642,240 C642,240 632,234 632,226 Z" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M716,224 C716,216 726,216 726,222 C726,216 736,216 736,224 C736,232 726,238 726,238 C726,238 716,232 716,224 Z" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
    </g>` +
    dustPuff({ cx: 215, cy: 236, scale: 0.56, cls: 'c30-puff', style: 'transform-box:view-box;transform-origin:215px 236px' }) +
    dustPuff({ cx: 525, cy: 236, scale: 0.56, cls: 'c30-puff', style: 'animation-delay:0.34s;transform-box:view-box;transform-origin:525px 236px' }) +
    dustPuff({ cx: 745, cy: 236, scale: 0.56, cls: 'c30-puff', style: 'animation-delay:0.68s;transform-box:view-box;transform-origin:745px 236px' })
    ),

    33: buildSvg(`
      @keyframes c33-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c33-sun{animation:c33-sun 3.4s linear infinite}
      @keyframes c33-koala-a{0%{transform:translateY(-5px) rotate(-2deg) scale(0.98,1.03)} 100%{transform:translateY(6px) rotate(2deg) scale(1.03,0.97)}}
      .c33-koala-a{animation:c33-koala-a 0.6s ease-in-out infinite alternate}
      @keyframes c33-koala-b{0%{transform:translateY(-5px) rotate(-2deg) scale(0.98,1.03)} 100%{transform:translateY(6px) rotate(2deg) scale(1.03,0.97)}}
      .c33-koala-b{animation:c33-koala-b 0.6s -0.3s ease-in-out infinite alternate}
      @keyframes c33-leaf{0%{transform:rotate(-8deg)} 100%{transform:rotate(9deg)}}
      .c33-leaf{animation:c33-leaf 0.85s ease-in-out infinite alternate}
      @keyframes c33-star{0%{opacity:0.3;transform:scale(0.6) rotate(-10deg)} 100%{opacity:1;transform:scale(1.2) rotate(12deg)}}
      .c33-star{animation:c33-star 0.52s ease-in-out infinite alternate}
    `,
    halftonePattern('c33-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 24 }) +
    halftonePattern('c33-fur', { spacing: 6, r: 1.9, fill: '#080808', opacity: 0.72, angle: 20 }),
    `<polygon points="-420,0 160,0 70,300 -420,300" fill="url(#c33-ht)"/>
    <polygon points="800,0 1380,0 1380,300 890,300" fill="url(#c33-ht)"/>` +
    sunburstRays({ cx: 480, cy: 150, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c33-sun', style: 'transform-box:view-box;transform-origin:480px 150px' }) +
    atomicStar({ cx: 148, cy: 196, r: 16, cls: 'c33-star', style: 'transform-box:fill-box;transform-origin:center' }) +
    atomicStar({ cx: 794, cy: 96, r: 18, cls: 'c33-star', style: 'animation-delay:-0.26s;transform-box:fill-box;transform-origin:center' }) +
    koalaThreeUnit({ tx: 274, scale: 0.94, furPat: 'c33-fur', koalaCls: 'c33-koala-a', leafCls: 'c33-leaf', hasTwig: false, wink: false }) +
    koalaThreeUnit({ tx: 572, scale: 0.94, furPat: 'c33-fur', koalaCls: 'c33-koala-b', leafCls: 'c33-leaf', hasTwig: true, wink: true })
    ),

    44: buildSvg(`
      @keyframes c44-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c44-sun{animation:c44-sun 3.4s linear infinite}
      @keyframes c44-drop{
        0%,10%{transform:translateY(0px) scale(1,1)}
        26%{transform:translateY(60px) scale(1.08,0.93)}
        38%{transform:translateY(66px) scale(1.11,0.9)}
        58%{transform:translateY(145px) scale(1.15,0.58)}
        70%{transform:translateY(135px) scale(1.08,0.66)}
        82%,100%{transform:translateY(142px) scale(1.12,0.62)}
      }
      .c44-drop{animation:c44-drop 2.5s cubic-bezier(0.22,1,0.36,1) 1 both}
      @keyframes c44-knee-l{
        0%,40%{transform:translateX(0px) rotate(0deg)}
        46%{transform:translateX(6px) rotate(2deg)}
        52%{transform:translateX(-4px) rotate(-1.5deg)}
        58%{transform:translateX(5px) rotate(1.8deg)}
        64%{transform:translateX(-3px) rotate(-1.2deg)}
        70%{transform:translateX(5px) rotate(1.8deg)}
        76%{transform:translateX(-3px) rotate(-1.2deg)}
        82%{transform:translateX(4px) rotate(1.5deg)}
        88%{transform:translateX(-3px) rotate(-1deg)}
        94%{transform:translateX(4px) rotate(1.2deg)}
        100%{transform:translateX(0px) rotate(0deg)}
      }
      .c44-knee-l{animation:c44-knee-l 2.5s ease-in-out 1 both}
      @keyframes c44-knee-r{
        0%,40%{transform:translateX(0px) rotate(0deg)}
        46%{transform:translateX(-6px) rotate(-2deg)}
        52%{transform:translateX(4px) rotate(1.5deg)}
        58%{transform:translateX(-5px) rotate(-1.8deg)}
        64%{transform:translateX(3px) rotate(1.2deg)}
        70%{transform:translateX(-5px) rotate(-1.8deg)}
        76%{transform:translateX(3px) rotate(1.2deg)}
        82%{transform:translateX(-4px) rotate(-1.5deg)}
        88%{transform:translateX(3px) rotate(1deg)}
        94%{transform:translateX(-4px) rotate(-1.2deg)}
        100%{transform:translateX(0px) rotate(0deg)}
      }
      .c44-knee-r{animation:c44-knee-r 2.5s ease-in-out 1 both}
      @keyframes c44-shiver{0%,42%{opacity:0} 48%,100%{opacity:1}}
      @keyframes c44-vib{0%{transform:translateX(-2px)} 100%{transform:translateX(2px)}}
      .c44-shiver{animation:c44-shiver 2.5s linear 1 both}
      .c44-vib{animation:c44-vib 0.09s ease-in-out infinite alternate}
      @keyframes c44-pop{0%,6%{opacity:0;transform:translate(0,0) scale(0.3) rotate(0deg)} 14%{opacity:1;transform:translate(18px,-12px) scale(1.2) rotate(45deg)} 34%,100%{opacity:0;transform:translate(58px,-34px) scale(0.7) rotate(160deg)}}
      .c44-pop{animation:c44-pop 2.5s ease-out 1 both}
      @keyframes c44-puff{0%,52%{opacity:0;transform:scale(0.25)} 62%{opacity:1;transform:scale(1.15)} 88%,100%{opacity:0;transform:scale(1.45) translateY(-10px)}}
      .c44-puff{animation:c44-puff 2.5s ease-out 1 both}
      @keyframes c44-streak{0%,10%{opacity:0;transform:translateY(-20px)} 24%,54%{opacity:0.9;transform:translateY(30px)} 66%,100%{opacity:0;transform:translateY(70px)}}
      .c44-streak{animation:c44-streak 2.5s ease-out 1 both}
    `,
    halftonePattern('c44-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 24 }) +
    halftonePattern('c44-shade', { spacing: 7, r: 2.0, fill: '#080808', opacity: 0.28, angle: 18 }),
    `<polygon points="-420,0 240,0 140,258 -420,258" fill="url(#c44-ht)"/>
    <polygon points="720,0 1380,0 1380,258 820,258" fill="url(#c44-ht)"/>` +
    sunburstRays({ cx: 480, cy: 150, count: 16, r: 840, color: '#FFFFFF', opacity: 0.23, cls: 'c44-sun', style: 'transform-box:view-box;transform-origin:480px 150px' }) +
    `<!-- Downward comic motion streaks as the Y-fronts drop -->
    <g class="c44-streak" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round">
      <line x1="312" y1="36" x2="312" y2="112"/>
      <line x1="648" y1="36" x2="648" y2="112"/>
      <line x1="480" y1="24" x2="480" y2="86"/>
    </g>

    <!-- Comic Stage Floor -->
    <rect x="-420" y="256" width="1800" height="64" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <ellipse cx="480" cy="262" rx="158" ry="10" fill="#FFFFFF" opacity="0.16"/>

    <!-- LAYER 1: Back interior rim of Y-fronts waistband (passes BEHIND the legs!) -->
    <g class="c44-drop" style="transform-box:view-box;transform-origin:480px 70px">
      <ellipse cx="480" cy="28" rx="138" ry="14" fill="#080808" stroke="#080808" stroke-width="4"/>
      <ellipse cx="412" cy="112" rx="52" ry="10" fill="#080808"/>
      <ellipse cx="548" cy="112" rx="52" ry="10" fill="#080808"/>
    </g>

    <!-- LAYER 2: Skinny Hairy Legs, Exaggerated KNOBBLY KNEES, Socks & 1950s Shoes -->
    <!-- Left Leg (knobbly knee bulges inward & outward!) -->
    <g class="c44-knee-l" style="transform-box:view-box;transform-origin:416px 248px">
      <!-- White comic halo -->
      <path d="M396,12 L434,12 L442,114 C460,117 468,131 456,140 C470,148 460,164 438,166 L430,236 L400,236 L406,164 C388,158 386,142 396,134 C388,125 394,114 406,112 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round"/>
      <!-- Skinny leg + huge double-bumped knobbly knee -->
      <path d="M396,12 L434,12 L442,114 C460,117 468,131 456,140 C470,148 460,164 438,166 L430,236 L400,236 L406,164 C388,158 386,142 396,134 C388,125 394,114 406,112 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.8" stroke-linejoin="round"/>
      <!-- Halftone outer leg shading -->
      <path d="M398,16 L412,16 L416,114 C402,118 398,152 414,164 L410,232 L402,232 L407,164 C390,158 388,124 406,112 Z" fill="url(#c44-shade)"/>
      <!-- Knobbly kneecap bumps, dimples & bony highlights -->
      <path d="M434,125 C447,124 452,134 441,139 M435,144 C449,144 451,155 438,158" fill="none" stroke="#080808" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M404,132 Q397,139 405,147" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="422" cy="138" r="2.2" fill="#080808"/>
      <!-- Funny curly shin hairs -->
      <path d="M399,180 Q391,178 394,184 M398,198 Q390,196 393,202 M433,188 Q441,186 438,192" fill="none" stroke="#080808" stroke-width="2" stroke-linecap="round"/>
      <!-- Droopy ankle sock -->
      <path d="M397,224 Q415,230 433,224 L434,244 L396,244 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="M397,231 Q415,236 433,231" fill="none" stroke="#FFD200" stroke-width="5"/>
      <!-- Clunky 1950s black brogue shoe (pigeon-toed slightly inward!) -->
      <path d="M392,242 L434,242 C448,242 458,250 456,260 L388,260 C386,252 388,245 392,242 Z" fill="#080808" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M402,248 Q418,245 432,250" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- Right Leg (knobbly knee bulges inward & outward!) -->
    <g class="c44-knee-r" style="transform-box:view-box;transform-origin:544px 248px">
      <!-- White comic halo -->
      <path d="M526,12 L564,12 L554,112 C566,114 572,125 564,134 C574,142 572,158 554,164 L560,236 L530,236 L522,166 C500,164 490,148 504,140 C492,131 500,117 518,114 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round"/>
      <!-- Skinny leg + huge double-bumped knobbly knee -->
      <path d="M526,12 L564,12 L554,112 C566,114 572,125 564,134 C574,142 572,158 554,164 L560,236 L530,236 L522,166 C500,164 490,148 504,140 C492,131 500,117 518,114 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.8" stroke-linejoin="round"/>
      <!-- Halftone outer leg shading -->
      <path d="M548,16 L562,16 L553,112 C568,122 570,156 553,164 L558,232 L550,232 L545,164 C560,152 558,118 544,114 Z" fill="url(#c44-shade)"/>
      <!-- Knobbly kneecap bumps, dimples & bony highlights -->
      <path d="M526,125 C513,124 508,134 519,139 M525,144 C511,144 509,155 522,158" fill="none" stroke="#080808" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M556,132 Q563,139 555,147" fill="none" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="538" cy="138" r="2.2" fill="#080808"/>
      <!-- Funny curly shin hairs -->
      <path d="M561,180 Q569,178 566,184 M562,198 Q570,196 567,202 M527,188 Q519,186 522,192" fill="none" stroke="#080808" stroke-width="2" stroke-linecap="round"/>
      <!-- Droopy ankle sock -->
      <path d="M527,224 Q545,230 563,224 L564,244 L526,244 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="M527,231 Q545,236 563,231" fill="none" stroke="#FFD200" stroke-width="5"/>
      <!-- Clunky 1950s black brogue shoe (pigeon-toed slightly inward!) -->
      <path d="M526,242 L568,242 C572,245 574,252 572,260 L504,260 C502,250 512,242 526,242 Z" fill="#080808" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M558,248 Q542,245 528,250" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- Shiver / Knocking-Knee Comic Vibration Lines & Sweat Drop once exposed! -->
    <g class="c44-shiver">
      <g class="c44-vib" fill="none" stroke="#080808" stroke-width="3.2" stroke-linecap="round">
        <path d="M374,122 Q364,139 374,156"/>
        <path d="M363,127 Q355,139 363,151"/>
        <path d="M586,122 Q596,139 586,156"/>
        <path d="M597,127 Q605,139 597,151"/>
        <path d="M475,130 L485,136 M485,144 L475,150"/>
      </g>` +
      sweatDrop({ x: 350, y: 98, scale: 0.82 }) +
      atomicStar({ cx: 612, cy: 102, r: 16, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3 }) +
    `</g>

    <!-- LAYER 3: Front of the BIG Y-FRONTS dropping down over the knees to the ankles! -->
    <g class="c44-drop" style="transform-box:view-box;transform-origin:480px 70px">
      <!-- Crisp white sticker halo -->
      <path d="M342,22 Q480,34 618,22 C636,56 638,90 616,114 Q572,102 522,124 L438,124 Q388,102 344,114 C322,90 324,56 342,22 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="12" stroke-linejoin="round"/>
      <!-- Main oversized baggy white Y-fronts body -->
      <path d="M342,22 Q480,34 618,22 C636,56 638,90 616,114 Q572,102 522,124 L438,124 Q388,102 344,114 C322,90 324,56 342,22 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Ben-Day halftone baggy side folds & pouch depth -->
      <path d="M568,26 L616,23 C634,56 635,88 615,112 Q592,106 566,111 C580,86 578,54 568,26 Z" fill="url(#c44-shade)"/>
      <path d="M440,94 Q480,114 520,94 L518,122 L442,122 Z" fill="url(#c44-shade)"/>

      <!-- Ribbed leg-opening trim bands -->
      <path d="M344,114 Q388,102 438,124 L444,114 Q390,90 338,104 Z" fill="#FFD200" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M616,114 Q572,102 522,124 L516,114 Q570,90 622,104 Z" fill="#FFD200" stroke="#080808" stroke-width="3.2" stroke-linejoin="round"/>

      <!-- SIGNATURE BOLD INVERTED-'Y' FRONT SEAM TAPE (unmistakable Y-fronts!) -->
      <path d="M473,41 L487,41 L487,77 L532,116 L520,123 L480,88 L440,123 L428,116 L473,77 Z" fill="#FFD200" stroke="#080808" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- Classic double-stitch dashed seam detail along the Y -->
      <path d="M480,44 L480,81 M480,81 L436,118 M480,81 L524,118" fill="none" stroke="#080808" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>

      <!-- Thick elasticated ribbed waistband -->
      <path d="M342,22 Q480,34 618,22 L622,40 Q480,52 338,40 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4.8" stroke-linejoin="round"/>
      <path d="M362,25 L360,41 M384,27 L382,43 M406,29 L405,45 M428,30 L427,46 M450,31 L450,47 M510,31 L510,47 M532,30 L533,46 M554,29 L555,45 M576,27 L578,43 M598,25 L600,41" stroke="#080808" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Woven front center waistband label -->
      <rect x="464" y="31" width="32" height="12" rx="2" fill="#FFD200" stroke="#080808" stroke-width="2.6"/>

      <!-- Baggy comic saggy wrinkle arcs -->
      <path d="M352,66 Q374,76 392,68 M568,68 Q586,76 608,66" fill="none" stroke="#080808" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- Top edge: bottom hem of 1950s shirt/jacket + flying popped button! -->
    <path d="M330,-14 L630,-14 L622,20 Q550,32 486,16 L480,6 L474,16 Q410,32 338,20 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
    <g class="c44-pop" style="transform-box:view-box;transform-origin:480px 22px">
      <circle cx="480" cy="22" r="9" fill="#FFD200" stroke="#080808" stroke-width="3"/>
      <circle cx="477" cy="20" r="1.4" fill="#080808"/><circle cx="483" cy="20" r="1.4" fill="#080808"/>
      <circle cx="477" cy="24" r="1.4" fill="#080808"/><circle cx="483" cy="24" r="1.4" fill="#080808"/>
    </g>` +
    dustPuff({ cx: 344, cy: 244, scale: 0.65, cls: 'c44-puff', style: 'transform-box:view-box;transform-origin:344px 244px' }) +
    dustPuff({ cx: 616, cy: 244, scale: 0.65, cls: 'c44-puff', style: 'transform-box:view-box;transform-origin:616px 244px' })
    ),

    50: buildSvg(`
      @keyframes c50-dart{0%{opacity:1;transform:translate(-250px,-135px) scale(1.22)} 13%{opacity:1;transform:translate(0px,0px) rotate(0deg) scale(1)} 17%{transform:rotate(-9deg)} 21%{transform:rotate(6deg)} 25%,100%{transform:rotate(0deg)}}
      .c50-dart{animation:c50-dart 2.6s ease-in 1 both}
      @keyframes c50-hit{0%,12%{opacity:0;transform:scale(0.3)} 16%{opacity:1;transform:scale(1.32)} 28%,100%{opacity:0;transform:scale(1.6)}}
      .c50-hit{animation:c50-hit 2.6s ease-out 1 both}
      @keyframes c50-bull{0%,20%{opacity:0;transform:translateY(210px) scale(0.9,1.12)} 32%{opacity:1;transform:translateY(-12px) rotate(-3deg) scale(1.04,0.96)} 40%{opacity:1;transform:translateY(0px) rotate(6deg) scale(1.06,0.95)} 55%{opacity:1;transform:translateY(-4px) rotate(9deg) scale(1.07,0.95)} 72%{opacity:1;transform:translateY(0px) rotate(5deg) scale(1.04,0.98)} 88%{opacity:1;transform:translateY(-3px) rotate(8deg) scale(1.06,0.96)} 100%{opacity:1;transform:translateY(0px) rotate(4deg) scale(1.02,1)}}
      .c50-bull{animation:c50-bull 2.6s ease-out 1 both}
      @keyframes c50-ring{0%,30%{transform:rotate(0deg)} 42%{transform:rotate(-18deg)} 58%{transform:rotate(16deg)} 75%{transform:rotate(-12deg)} 100%{transform:rotate(4deg)}}
      .c50-ring{animation:c50-ring 2.6s ease-in-out 1 both}
      @keyframes c50-snort{0%,32%{opacity:0;transform:scale(0.3) translate(0,0)} 44%{opacity:0.95;transform:scale(1) translate(-10px,6px)} 62%{opacity:0;transform:scale(1.25) translate(-22px,14px)} 100%{opacity:0}}
      .c50-snort{animation:c50-snort 2.6s ease-out 1 both}
      @keyframes c50-moo{0%,36%{opacity:0;transform:scale(0.5)} 44%{opacity:1;transform:scale(1.08)} 60%{opacity:0.35;transform:scale(1.22)} 74%{opacity:1;transform:scale(1.08)} 92%{opacity:0.25;transform:scale(1.24)} 100%{opacity:0}}
      .c50-moo{animation:c50-moo 2.6s ease-in-out 1 both}
    `,
    halftonePattern('c50-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.23, angle: 24 }),
    `<polygon points="480,0 1380,0 1380,300 440,300" fill="url(#c50-ht)"/>
    <line x1="484" y1="-10" x2="438" y2="310" stroke="#080808" stroke-width="6"/>` +
    focusLines({ cx: 310, cy: 150, count: 32, innerR: 118, outerR: 520, color: '#FFFFFF', opacity: 0.34, seed: 50, maxWidth: 9 }) +
    `<circle cx="322" cy="160" r="106" fill="url(#c50-ht)"/>
    <circle cx="310" cy="150" r="106" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14"/>
    <circle cx="310" cy="150" r="106" fill="#080808"/>
    <circle cx="310" cy="150" r="86" fill="#FFD200" stroke="#080808" stroke-width="4"/>
    <circle cx="310" cy="150" r="72" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
    <circle cx="310" cy="150" r="50" fill="#080808"/>
    <circle cx="310" cy="150" r="36" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>
    <path d="M224,150 L396,150 M310,64 L310,236 M249,89 L371,211 M371,89 L249,211" fill="none" stroke="#080808" stroke-width="3"/>
    <circle cx="310" cy="150" r="18" fill="#FFD200" stroke="#080808" stroke-width="3.5"/>
    <circle cx="310" cy="150" r="8.5" fill="#080808"/>` +
    impactBurst({ cx: 310, cy: 150, outerR: 46, innerR: 18, points: 8, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 3.5, cls: 'c50-hit', style: 'transform-box:view-box;transform-origin:310px 150px' }) +
    `<g class="c50-dart" style="transform-box:view-box;transform-origin:310px 150px">
      <path d="M310,150 L276,130" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M310,150 L276,130" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      <path d="M232,96 L282,126 L274,138 L224,108 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="232,98 192,66 184,84 214,102 178,100 186,118 226,108" fill="#FFD200" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <g class="c50-bull" style="transform-box:view-box;transform-origin:640px 260px">
      <path d="M560,286 C564,218 594,200 640,200 C686,200 716,218 720,286 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M584,116 C544,102 526,68 544,42 C554,66 574,82 598,90 Z M696,116 C736,102 754,68 736,42 C726,66 706,82 682,90 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M590,104 C590,74 690,74 690,104 L696,162 C696,192 584,192 584,162 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M560,286 C564,218 594,200 640,200 C686,200 716,218 720,286 Z" fill="#080808"/>
      <path d="M584,116 C544,102 526,68 544,42 C554,66 574,82 598,90 Z M696,116 C736,102 754,68 736,42 C726,66 706,82 682,90 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>
      <path d="M590,104 C590,74 690,74 690,104 L696,162 C696,192 584,192 584,162 Z" fill="#080808"/>
      <path d="M648,84 C674,86 688,96 690,106 L696,162 C696,178 674,186 654,188 L652,102 Z" fill="url(#c50-ht)"/>
      <path d="M602,110 L624,118 M678,110 L656,118" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>` +
      pieEye({ cx: 614, cy: 128, r: 9.5, dir: 'right' }) +
      pieEye({ cx: 666, cy: 128, r: 9.5, dir: 'left' }) +
      `<ellipse cx="640" cy="176" rx="46" ry="30" fill="#FFFFFF" stroke="#080808" stroke-width="5"/>
      <ellipse cx="640" cy="192" rx="15" ry="12" fill="#080808"/>
      <circle cx="620" cy="166" r="5.5" fill="#080808"/><circle cx="660" cy="166" r="5.5" fill="#080808"/>
      <circle cx="640" cy="198" r="11" class="c50-ring" fill="none" stroke="#FFD200" stroke-width="4.5" style="transform-box:view-box;transform-origin:640px 189px"/>` +
      dustPuff({ cx: 588, cy: 174, scale: 0.48, cls: 'c50-snort', style: 'transform-box:view-box;transform-origin:588px 174px' }) +
    `</g>
    <path d="M714,148 Q734,174 714,200 M734,136 Q760,174 734,212 M754,124 Q786,174 754,224" class="c50-moo" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:725px 174px"/>`
    ),

    55: buildSvg(`
      @keyframes c55-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c55-sun{animation:c55-sun 3.6s linear infinite}
      @keyframes c55-sway-a{0%{transform:rotate(-4deg) translateY(3px)} 100%{transform:rotate(4deg) translateY(-4px)}}
      .c55-sway-a{animation:c55-sway-a 0.55s ease-in-out infinite alternate}
      @keyframes c55-sway-b{0%{transform:rotate(-4deg) translateY(3px)} 100%{transform:rotate(4deg) translateY(-4px)}}
      .c55-sway-b{animation:c55-sway-b 0.55s ease-in-out -0.28s infinite alternate}
      @keyframes c55-tongue{0%{opacity:0.25;transform:scaleX(0.45)} 100%{opacity:1;transform:scaleX(1.12)}}
      .c55-tongue{animation:c55-tongue 0.18s ease-out infinite alternate}
      @keyframes c55-rattle{0%{opacity:0.25;transform:scale(0.65)} 100%{opacity:1;transform:scale(1.15)}}
      .c55-rattle{animation:c55-rattle 0.16s ease-in-out infinite alternate}
    `,
    halftonePattern('c55-ht', { spacing: 11, r: 3.0, fill: '#080808', opacity: 0.22, angle: 24 }),
    `<polygon points="-420,0 220,0 130,220 -420,220" fill="url(#c55-ht)"/>
    <polygon points="740,0 1380,0 1380,220 830,220" fill="url(#c55-ht)"/>` +
    sunburstRays({ cx: 480, cy: 42, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c55-sun', style: 'transform-box:view-box;transform-origin:480px 42px' }) +
    `<circle cx="480" cy="42" r="26" fill="#FFFFFF" stroke="#080808" stroke-width="5"/>
    <path d="M480,4 L480,12 M480,72 L480,80 M442,42 L450,42 M510,42 L518,42 M453,15 L459,21 M501,63 L507,69 M507,15 L501,21 M459,63 L453,69" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <path d="M-420,214 Q-160,174 120,212 Q440,248 760,206 Q1080,170 1380,214 L1380,340 L-420,340 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5"/>
    <path d="M128,236 L128,120 C128,108 148,108 148,120 L148,236 M128,168 L108,168 C100,168 98,158 98,144 L98,136 C98,128 112,128 112,136 L112,154 L128,154 M148,158 L168,158 C176,158 178,148 178,134 L178,126 C178,118 164,118 164,126 L164,144 L148,144" fill="#080808" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
    <path d="M138,118 L138,224" fill="none" stroke="#FFD200" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M812,236 L812,116 C812,104 832,104 832,116 L832,236 M812,162 L792,162 C784,162 782,152 782,138 L782,130 C782,122 796,122 796,130 L796,148 L812,148 M832,152 L852,152 C860,152 862,142 862,128 L862,120 C862,112 848,112 848,120 L848,138 L832,138" fill="#080808" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
    <path d="M822,114 L822,222" fill="none" stroke="#FFD200" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-420,240 Q-120,214 220,244 Q560,268 920,236 Q1160,216 1380,242 L1380,340 L-420,340 Z" fill="#080808" stroke="#080808" stroke-width="5"/>
    <path d="M40,268 Q180,256 340,268 M560,268 Q720,256 880,268" fill="none" stroke="#FFD200" stroke-width="4.5" stroke-linecap="round"/>
    <g class="c55-sway-a" style="transform-box:view-box;transform-origin:314px 228px">
      <path d="M366,74 L272,74 L272,144 C326,130 368,154 368,190 C368,224 314,242 256,222" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M366,74 L272,74 L272,144 C326,130 368,154 368,190 C368,224 314,242 256,222" fill="none" stroke="#080808" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="264,104 272,94 280,104 272,114" fill="#FFD200"/><polygon points="314,132 326,134 322,146 310,144" fill="#FFD200"/>
      <polygon points="358,176 370,180 364,192 352,188" fill="#FFD200"/><polygon points="316,218 326,222 318,232 308,228" fill="#FFD200"/>
      <circle cx="248" cy="220" r="10" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
      <circle cx="234" cy="214" r="8" fill="#FFD200" stroke="#080808" stroke-width="3.5"/>
      <circle cx="222" cy="208" r="6" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M354,56 L402,64 L404,80 L368,88 L354,84 Z" fill="#080808" stroke="#FFFFFF" stroke-width="5.5" stroke-linejoin="round"/>` +
      pieEye({ cx: 382, cy: 70, r: 5.5, dir: 'right' }) +
      `<path d="M402,74 L434,74 L448,66 M434,74 L448,82" class="c55-tongue" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:402px 74px"/>
    </g>
    <g class="c55-sway-b" style="transform-box:view-box;transform-origin:638px 228px">
      <path d="M690,74 L596,74 L596,144 C650,130 692,154 692,190 C692,224 638,242 580,222" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M690,74 L596,74 L596,144 C650,130 692,154 692,190 C692,224 638,242 580,222" fill="none" stroke="#080808" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="588,104 596,94 604,104 596,114" fill="#FFD200"/><polygon points="638,132 650,134 646,146 634,144" fill="#FFD200"/>
      <polygon points="682,176 694,180 688,192 676,188" fill="#FFD200"/><polygon points="640,218 650,222 642,232 632,228" fill="#FFD200"/>
      <circle cx="572" cy="220" r="10" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
      <circle cx="558" cy="214" r="8" fill="#FFD200" stroke="#080808" stroke-width="3.5"/>
      <circle cx="546" cy="208" r="6" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <path d="M678,56 L726,64 L728,80 L692,88 L678,84 Z" fill="#080808" stroke="#FFFFFF" stroke-width="5.5" stroke-linejoin="round"/>` +
      pieEye({ cx: 706, cy: 70, r: 5.5, dir: 'right' }) +
      `<path d="M726,74 L758,74 L772,66 M758,74 L772,82" class="c55-tongue" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:726px 74px"/>
    </g>` +
    dustPuff({ cx: 214, cy: 186, scale: 0.38, cls: 'c55-rattle', style: 'transform-box:view-box;transform-origin:214px 186px' }) +
    dustPuff({ cx: 538, cy: 186, scale: 0.38, cls: 'c55-rattle', style: 'animation-delay:-0.08s;transform-box:view-box;transform-origin:538px 186px' })
    ),

    53: buildSvg(`
      @keyframes c53-road{0%{transform:translateX(0px)} 100%{transform:translateX(-96px)}}
      .c53-road{animation:c53-road 0.3s linear infinite}
      @keyframes c53-speed{0%{transform:translateX(200px)} 100%{transform:translateX(-900px)}}
      .c53-speed{animation:c53-speed 0.38s linear infinite}
      @keyframes c53-rival-a{0%{opacity:1;transform:translateX(540px)} 100%{opacity:1;transform:translateX(-720px)}}
      .c53-rival-a{animation:c53-rival-a 1.25s linear 1 both}
      @keyframes c53-rival-b{0%{opacity:1;transform:translateX(540px)} 100%{opacity:1;transform:translateX(-720px)}}
      .c53-rival-b{animation:c53-rival-b 1.25s 1.05s linear 1 both}
      @keyframes c53-herbie{0%{transform:translate(-85px,2px) rotate(-2deg)} 35%{transform:translate(10px,-4px) rotate(2deg)} 70%{transform:translate(58px,1px) rotate(-1deg)} 100%{transform:translate(78px,-2px) rotate(0deg)}}
      .c53-herbie{animation:c53-herbie 2.6s ease-out 1 both}
      @keyframes c53-wheel{0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}}
      .c53-wheel{animation:c53-wheel 0.35s linear infinite}
      @keyframes c53-puff{0%{opacity:0.95;transform:translate(8px,4px) scale(0.3)} 100%{opacity:0;transform:translate(-65px,-18px) scale(0.95)}}
      .c53-puff{animation:c53-puff 0.45s ease-out infinite}
    `,
    halftonePattern('c53-ht', { spacing: 11, r: 2.9, fill: '#080808', opacity: 0.2, angle: 0 }),
    `<rect x="-420" y="0" width="1800" height="168" fill="url(#c53-ht)" opacity="0.65"/>` +
    speedStreaks({ count: 11, yMin: 16, yMax: 145, color: '#FFFFFF', opacity: 0.78, cls: 'c53-speed', seed: 53 }) +
    `<rect x="-420" y="168" width="1800" height="150" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M-420,174 L1480,174" class="c53-road" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="28 28"/>
    <path d="M-420,236 L1480,236" class="c53-road" fill="none" stroke="#FFD200" stroke-width="10" stroke-linecap="round" stroke-dasharray="52 44"/>
    <g class="c53-rival-a" style="transform-box:view-box;transform-origin:472px 150px">
      <path d="M364,166 L372,144 L412,140 L444,122 L512,122 L546,142 L578,148 L582,166 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="406" cy="166" r="14" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/><circle cx="536" cy="166" r="14" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/>
    </g>
    <g class="c53-rival-b" style="transform-box:view-box;transform-origin:472px 150px">
      <path d="M364,166 L372,144 L412,140 L444,122 L512,122 L546,142 L578,148 L582,166 Z" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="406" cy="166" r="14" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/><circle cx="536" cy="166" r="14" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/>
    </g>
    <g class="c53-herbie" style="transform-box:view-box;transform-origin:425px 180px">` +
      comicCloud({ cx: 222, cy: 204, scale: 0.45, cls: 'c53-puff', style: 'transform-box:view-box;transform-origin:222px 204px' }) +
      comicCloud({ cx: 200, cy: 196, scale: 0.55, cls: 'c53-puff', style: 'animation-delay:-0.22s;transform-box:view-box;transform-origin:200px 196px' }) +
      `<path d="M262,216 C252,214 250,192 264,174 C274,142 304,96 382,92 C452,88 492,122 508,146 C544,148 584,160 594,186 C598,200 594,214 580,218 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M262,216 C252,214 250,192 264,174 C274,142 304,96 382,92 C452,88 492,122 508,146 C544,148 584,160 594,186 C598,200 594,214 580,218 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M268,200 L588,200 C592,208 588,214 580,218 L262,216 C258,212 260,206 268,200 Z" fill="url(#c53-ht)"/>
      <path d="M312,142 C324,112 362,102 394,102 L394,142 Z M404,102 C436,104 468,120 486,142 L404,142 Z" fill="#080808" stroke="#080808" stroke-width="3" stroke-linejoin="round"/>
      <path d="M268,178 L586,182" fill="none" stroke="#FFD200" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="576" cy="168" rx="9" ry="13" fill="#FFD200" stroke="#080808" stroke-width="4"/>
      <rect x="244" y="198" width="24" height="13" rx="6" fill="#FFFFFF" stroke="#080808" stroke-width="4"/><rect x="578" y="200" width="26" height="13" rx="6" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
      <circle cx="416" cy="178" r="30" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>
      <path d="M412,163 L398,163 L397,175 C402,173 412,174 412,184 C412,191 404,194 396,191 M420,164 C428,161 434,166 432,173 C431,176 427,177 423,177 C429,178 434,182 433,188 C432,193 424,195 418,191" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="c53-wheel" style="transform-box:view-box;transform-origin:316px 220px"><circle cx="316" cy="220" r="28" fill="#080808" stroke="#FFFFFF" stroke-width="4.5"/><circle cx="316" cy="220" r="14" fill="#FFFFFF"/><line x1="316" y1="206" x2="316" y2="234" stroke="#080808" stroke-width="3"/><line x1="302" y1="220" x2="330" y2="220" stroke="#080808" stroke-width="3"/><circle cx="316" cy="220" r="6" fill="#FFD200" stroke="#080808" stroke-width="2.5"/></g>
      <g class="c53-wheel" style="transform-box:view-box;transform-origin:530px 220px"><circle cx="530" cy="220" r="28" fill="#080808" stroke="#FFFFFF" stroke-width="4.5"/><circle cx="530" cy="220" r="14" fill="#FFFFFF"/><line x1="530" y1="206" x2="530" y2="234" stroke="#080808" stroke-width="3"/><line x1="516" y1="220" x2="544" y2="220" stroke="#080808" stroke-width="3"/><circle cx="530" cy="220" r="6" fill="#FFD200" stroke="#080808" stroke-width="2.5"/></g>
    </g>`
    ),

    57: buildSvg(`
      @keyframes c57-bottle{0%{transform:translate(-10px,-4px) rotate(-4deg)} 8%{transform:translate(10px,4px) rotate(3deg)} 14%{transform:translate(-12px,-5px) rotate(-5deg)} 22%{transform:translate(14px,5px) rotate(4deg)} 30%{transform:translate(-6px,-2px) rotate(-2deg)} 40%,100%{transform:translate(0px,0px) rotate(0deg)}}
      .c57-bottle{animation:c57-bottle 2.6s ease-out 1 both}
      @keyframes c57-splat{0%,20%{opacity:0;transform:scaleX(0.06) scaleY(0.4)} 29%{opacity:1;transform:scaleX(1.16) scaleY(1.06)} 37%{opacity:1;transform:scaleX(0.92) scaleY(0.96)} 46%{opacity:1;transform:scaleX(1.06) scaleY(1.02)} 58%{opacity:1;transform:scaleX(0.98) scaleY(1.0)} 78%{opacity:1;transform:scaleX(1.02) scaleY(1.01)} 100%{opacity:1;transform:scaleX(1) scaleY(1)}}
      .c57-splat{animation:c57-splat 2.6s cubic-bezier(0.22,1,0.36,1) 1 both}
      @keyframes c57-thump{0%,6%{opacity:0;transform:scale(0.3)} 10%{opacity:1;transform:scale(1.1)} 16%,20%{opacity:0;transform:scale(1.3)} 24%{opacity:1;transform:scale(1.25)} 34%,100%{opacity:0;transform:scale(1.4)}}
      .c57-thump{animation:c57-thump 2.6s ease-out 1 both}
    `,
    halftonePattern('c57-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.24, angle: 24 }),
    `<polygon points="480,0 1380,0 1380,300 560,300" fill="url(#c57-ht)"/>` +
    focusLines({ cx: 660, cy: 165, count: 32, innerR: 130, outerR: 720, color: '#FFFFFF', opacity: 0.3, seed: 57, maxWidth: 10 }) +
    `<g class="c57-splat" style="transform-box:view-box;transform-origin:326px 163px">
      <path d="M326,154 C415,148 498,164 594,158 C612,116 648,104 674,134 C714,92 766,90 740,148 C800,150 818,188 748,204 C782,250 728,268 690,224 C662,262 622,248 616,202 C520,190 430,174 326,172 Z" fill="#080808" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round"/>
      <path d="M636,136 C656,120 684,126 692,144" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
      <circle cx="792" cy="108" r="14" fill="#080808" stroke="#FFFFFF" stroke-width="4.5"/>
      <circle cx="826" cy="196" r="11" fill="#080808" stroke="#FFFFFF" stroke-width="4"/>
      <circle cx="540" cy="134" r="9" fill="#FFFFFF"/>
      <circle cx="688" cy="178" r="15" fill="#FFD200"/>
    </g>
    <g class="c57-bottle" style="transform-box:view-box;transform-origin:244px 144px">
      <g class="c57-thump" style="transform-box:view-box;transform-origin:100px 130px">
        <line x1="102" y1="92" x2="66" y2="80" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
        <line x1="94" y1="126" x2="54" y2="124" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
        <line x1="106" y1="162" x2="68" y2="178" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      </g>
      <path d="M-34,-82 L34,-82 L38,-6 C38,14 19,20 15,44 L11,88 L-11,88 L-15,44 C-19,20 -38,14 -38,-6 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <path d="M-34,-82 L34,-82 L38,-6 C38,14 19,20 15,44 L11,88 L-11,88 L-15,44 C-19,20 -38,14 -38,-6 Z" fill="#080808" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <path d="M-28,-74 L-30,-10 M-9,28 L-7,54" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <polygon points="-14,58 14,58 12,72 -12,72" fill="#FFFFFF" stroke="#080808" stroke-width="2.5" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <polygon points="-18,-68 18,-68 28,-22 20,-13 -20,-13 -28,-22" fill="#FFFFFF" stroke="#080808" stroke-width="2.5" stroke-linejoin="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <polygon points="-14,-63 14,-63 22,-23 16,-17 -16,-17 -22,-23" fill="none" stroke="#080808" stroke-width="2.2" stroke-linejoin="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <ellipse cx="0" cy="-44" rx="13" ry="11" fill="#FFD200" stroke="#080808" stroke-width="2.5" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <path d="M-9,-32 L-3,-35 L0,-25 L3,-35 L9,-32 L3,-37 L0,-39 L-3,-37 Z" fill="#080808" stroke="#080808" stroke-width="1.5" stroke-linejoin="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <path d="M-7,-49 A7,6 0 0,1 -2,-52" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <rect x="-15" y="85" width="30" height="9" rx="3" fill="#FFFFFF" stroke="#080808" stroke-width="3.2" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <rect x="-8" y="87" width="16" height="7" fill="#080808" transform="translate(232, 144) rotate(-80) scale(1.28)"/>
      <rect x="-24" y="69" width="18" height="10" rx="3" fill="#FFFFFF" stroke="#080808" stroke-width="3" transform="translate(232, 144) rotate(-80) scale(1.28) rotate(-48 -15 74)"/>
    </g>`
    ),

    59: buildSvg(`
      @keyframes c59-speed{0%{transform:translateX(0)} 100%{transform:translateX(1950px)}}
      .c59-speed{animation:c59-speed 0.45s linear infinite}
      @keyframes c59-sleepers{0%{transform:translateX(0)} 100%{transform:translateX(-80px)}}
      .c59-sleepers{animation:c59-sleepers 0.3s linear infinite}
      @keyframes c59-poles{0%{transform:translateX(0)} 100%{transform:translateX(-280px)}}
      .c59-poles{animation:c59-poles 0.75s linear infinite}
      @keyframes c59-chug{0%{transform:translateY(-2.5px)} 100%{transform:translateY(3.5px)}}
      .c59-chug{animation:c59-chug 0.2s ease-in-out infinite alternate}
      @keyframes c59-wheel{0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}}
      .c59-wheel{animation:c59-wheel 0.4s linear infinite}
      @keyframes c59-piston{0%{transform:translate(0px,-4px)} 25%{transform:translate(7px,0px)} 50%{transform:translate(0px,4px)} 75%{transform:translate(-7px,0px)} 100%{transform:translate(0px,-4px)}}
      .c59-piston{animation:c59-piston 0.4s linear infinite}
      @keyframes c59-puff{0%{opacity:0.95;transform:translate(12px,14px) scale(0.45)} 100%{opacity:0;transform:translate(-78px,-28px) scale(1.38)}}
      .c59-puff{animation:c59-puff 0.62s ease-out infinite}
    `,
    halftonePattern('c59-ht', { spacing: 11, r: 2.8, fill: '#080808', opacity: 0.18, angle: 0 }) +
    `<g id="nkp1"><rect x="0" y="0" width="32" height="12" fill="#080808"/></g>
    <g id="nkp2"><rect x="0" y="-2" width="28" height="4" fill="#FFFFFF"/></g>
    <g id="nkp3"><rect x="0" y="80" width="10" height="176" fill="#080808" opacity="0.22"/><rect x="-14" y="92" width="38" height="6" fill="#080808" opacity="0.22"/></g>`,
    `<rect x="-420" y="0" width="1800" height="256" fill="url(#c59-ht)" opacity="0.6"/>
    <g class="c59-poles">
      <use href="#nkp3" transform="translate(-140,0)"/><use href="#nkp3" transform="translate(140,0)"/>
      <use href="#nkp3" transform="translate(420,0)"/><use href="#nkp3" transform="translate(700,0)"/>
      <use href="#nkp3" transform="translate(980,0)"/><use href="#nkp3" transform="translate(1260,0)"/>
    </g>
    <polygon points="-560,34 -240,28 -280,42 -560,39" class="c59-speed" fill="#FFFFFF" opacity="0.85"/>
    <polygon points="-520,74 -260,69 -290,79 -520,77" class="c59-speed" fill="#080808" opacity="0.85"/>
    <rect x="-420" y="256" width="1800" height="9" fill="#080808"/>
    <g class="c59-sleepers">
      <use href="#nkp1" transform="translate(-420, 268)"/><use href="#nkp1" transform="translate(-340, 268)"/>
      <use href="#nkp1" transform="translate(-260, 268)"/><use href="#nkp1" transform="translate(-180, 268)"/>
      <use href="#nkp1" transform="translate(-100, 268)"/><use href="#nkp1" transform="translate(-20, 268)"/>
      <use href="#nkp1" transform="translate(60, 268)"/><use href="#nkp1" transform="translate(140, 268)"/>
      <use href="#nkp1" transform="translate(220, 268)"/><use href="#nkp1" transform="translate(300, 268)"/>
      <use href="#nkp1" transform="translate(380, 268)"/><use href="#nkp1" transform="translate(460, 268)"/>
      <use href="#nkp1" transform="translate(540, 268)"/><use href="#nkp1" transform="translate(620, 268)"/>
      <use href="#nkp1" transform="translate(700, 268)"/><use href="#nkp1" transform="translate(780, 268)"/>
      <use href="#nkp1" transform="translate(860, 268)"/><use href="#nkp1" transform="translate(940, 268)"/>
      <use href="#nkp1" transform="translate(1020, 268)"/><use href="#nkp1" transform="translate(1100, 268)"/>
      <use href="#nkp1" transform="translate(1180, 268)"/><use href="#nkp1" transform="translate(1260, 268)"/>
      <use href="#nkp1" transform="translate(1340, 268)"/><use href="#nkp1" transform="translate(1420, 268)"/>
    </g>` +
    comicCloud({ cx: 618, cy: 62, scale: 0.56, cls: 'c59-puff', style: 'transform-box:view-box;transform-origin:618px 62px' }) +
    comicCloud({ cx: 562, cy: 48, scale: 0.72, cls: 'c59-puff', style: 'animation-delay:-0.2s;transform-box:view-box;transform-origin:562px 48px' }) +
    comicCloud({ cx: 492, cy: 40, scale: 0.84, cls: 'c59-puff', style: 'animation-delay:-0.4s;transform-box:view-box;transform-origin:492px 40px' }) +
    `<polygon points="736,154 960,94 960,214" class="c59-chug" fill="#FFFFFF" opacity="0.34"/>
    <g class="c59-chug">
      <path d="M126,142 Q150,118 184,124 Q218,116 244,142 Z" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
      <rect x="120" y="142" width="132" height="74" rx="6" fill="#080808" stroke="#FFFFFF" stroke-width="6"/>
      <rect x="136" y="160" width="100" height="10" fill="#FFD200"/>
      <path d="M262,218 L262,92 L386,92 L386,128 L466,128 C466,104 498,104 498,128 L602,128 L602,76 L646,76 L646,128 L712,128 L728,176 L758,224 L262,224 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M254,94 L394,94 L394,104 L386,104 L386,216 L262,216 L262,104 L254,104 Z" fill="#080808"/>
      <rect x="284" y="116" width="66" height="44" rx="5" fill="#FFD200" stroke="#FFFFFF" stroke-width="3.5"/>
      <rect x="380" y="128" width="334" height="88" rx="10" fill="#080808"/>
      <rect x="394" y="134" width="306" height="10" rx="5" fill="#FFFFFF" opacity="0.24"/>
      <path d="M466,128 C466,104 498,104 498,128 Z" fill="#080808"/>
      <polygon points="604,130 644,130 654,76 594,76" fill="#080808"/>
      <rect x="590" y="72" width="68" height="10" rx="4" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>
      <rect x="710" y="142" width="22" height="24" rx="4" fill="#FFD200" stroke="#FFFFFF" stroke-width="3"/>
      <polygon points="712,184 712,222 762,222" fill="#FFFFFF" stroke="#080808" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="400" y="146" width="292" height="10" fill="#FFD200"/>
    </g>
    <g class="c59-wheel" style="transform-box:view-box;transform-origin:338px 220px"><use href="#nkp2" transform="translate(338, 219) rotate(-90)"/><use href="#nkp2" transform="translate(338.866, 219.5) rotate(-30)"/><use href="#nkp2" transform="translate(338.866, 220.5) rotate(30)"/><use href="#nkp2" transform="translate(338, 221) rotate(90)"/><use href="#nkp2" transform="translate(337.134, 220.5) rotate(150)"/><use href="#nkp2" transform="translate(337.134, 219.5) rotate(210)"/></g>
    <circle cx="338" cy="220" r="34" class="c59-wheel" fill="none" stroke="#FFFFFF" stroke-width="5" style="transform-box:view-box;transform-origin:338px 220px"/><circle cx="338" cy="220" r="8" fill="#FFD200"/>
    <g class="c59-wheel" style="transform-box:view-box;transform-origin:452px 220px"><use href="#nkp2" transform="translate(452, 219) rotate(-90)"/><use href="#nkp2" transform="translate(452.866, 219.5) rotate(-30)"/><use href="#nkp2" transform="translate(452.866, 220.5) rotate(30)"/><use href="#nkp2" transform="translate(452, 221) rotate(90)"/><use href="#nkp2" transform="translate(451.134, 220.5) rotate(150)"/><use href="#nkp2" transform="translate(451.134, 219.5) rotate(210)"/></g>
    <circle cx="452" cy="220" r="34" class="c59-wheel" fill="none" stroke="#FFFFFF" stroke-width="5" style="transform-box:view-box;transform-origin:452px 220px"/><circle cx="452" cy="220" r="8" fill="#FFD200"/>
    <g class="c59-wheel" style="transform-box:view-box;transform-origin:566px 220px"><use href="#nkp2" transform="translate(566, 219) rotate(-90)"/><use href="#nkp2" transform="translate(566.866, 219.5) rotate(-30)"/><use href="#nkp2" transform="translate(566.866, 220.5) rotate(30)"/><use href="#nkp2" transform="translate(566, 221) rotate(90)"/><use href="#nkp2" transform="translate(565.134, 220.5) rotate(150)"/><use href="#nkp2" transform="translate(565.134, 219.5) rotate(210)"/></g>
    <circle cx="566" cy="220" r="34" class="c59-wheel" fill="none" stroke="#FFFFFF" stroke-width="5" style="transform-box:view-box;transform-origin:566px 220px"/><circle cx="566" cy="220" r="8" fill="#FFD200"/>
    <circle cx="156" cy="228" r="24" class="c59-wheel" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" style="transform-box:view-box;transform-origin:156px 228px"/>
    <circle cx="220" cy="228" r="24" class="c59-wheel" fill="#080808" stroke="#FFFFFF" stroke-width="4.5" style="transform-box:view-box;transform-origin:220px 228px"/>
    <circle cx="664" cy="232" r="22" class="c59-wheel" fill="#080808" stroke="#FFFFFF" stroke-width="4" style="transform-box:view-box;transform-origin:664px 232px"/>
    <rect x="330" y="213" width="244" height="14" rx="7" class="c59-piston" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>`
    ),

    66: buildSvg(`
      @keyframes c66-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c66-sun{animation:c66-sun 3.6s linear infinite}
      @keyframes c66-prawn{0%{transform:translateY(-3px) rotate(-1.5deg)} 100%{transform:translateY(3px) rotate(1.5deg)}}
      .c66-prawn{animation:c66-prawn 0.65s ease-in-out infinite alternate}
      @keyframes c66-claw{0%{transform:translateY(0px) rotate(0deg)} 8%{transform:translateY(-10px) rotate(6deg)} 14%{transform:translateY(6px) rotate(-8deg)} 20%{transform:translateY(-9px) rotate(6deg)} 27%{transform:translateY(6px) rotate(-8deg)} 35%{transform:translateY(0px) rotate(0deg)} 56%{transform:translateY(0px) rotate(0deg)} 62%{transform:translateY(-10px) rotate(6deg)} 68%{transform:translateY(6px) rotate(-8deg)} 74%{transform:translateY(-9px) rotate(6deg)} 80%{transform:translateY(6px) rotate(-8deg)} 88%,100%{transform:translateY(0px) rotate(0deg)}}
      .c66-claw{animation:c66-claw 2.6s ease-out forwards}
      @keyframes c66-click{0%,12%{opacity:0;transform:scale(0.4)} 15%{opacity:1;transform:scale(1.18)} 21%{opacity:0;transform:scale(1.35)} 25%{opacity:0;transform:scale(0.4)} 28%{opacity:1;transform:scale(1.18)} 34%{opacity:0;transform:scale(1.35)} 66%{opacity:0;transform:scale(0.4)} 69%{opacity:1;transform:scale(1.18)} 75%{opacity:0;transform:scale(1.35)} 78%{opacity:0;transform:scale(0.4)} 81%{opacity:1;transform:scale(1.18)} 87%,100%{opacity:0;transform:scale(1.35)}}
      .c66-click{animation:c66-click 2.6s ease-out both}
      @keyframes c66-cursor{0%{transform:scale(1)} 14%{transform:scale(0.82) translate(2px,2px)} 20%{transform:scale(1)} 27%{transform:scale(0.82) translate(2px,2px)} 35%{transform:scale(1)} 68%{transform:scale(0.82) translate(2px,2px)} 74%{transform:scale(1)} 80%{transform:scale(0.82) translate(2px,2px)} 88%,100%{transform:scale(1)}}
      .c66-cursor{animation:c66-cursor 2.6s ease-out forwards}
    `,
    halftonePattern('c66-ht', { spacing: 11, r: 3.0, fill: '#080808', opacity: 0.22, angle: 24 }),
    `<polygon points="-420,0 180,0 100,236 -420,236" fill="url(#c66-ht)"/>
    <polygon points="780,0 1380,0 1380,236 860,236" fill="url(#c66-ht)"/>` +
    sunburstRays({ cx: 324, cy: 114, count: 16, r: 840, color: '#FFFFFF', opacity: 0.2, cls: 'c66-sun', style: 'transform-box:view-box;transform-origin:324px 114px' }) +
    `<rect x="-420" y="236" width="1800" height="84" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M470,198 Q488,226 502,224" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
    <path d="M470,198 Q488,226 502,224" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
    <rect x="310" y="202" width="28" height="32" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>
    <rect x="276" y="226" width="96" height="12" rx="4" fill="#FFFFFF" stroke="#080808" stroke-width="4"/>
    <rect x="310" y="198" width="28" height="30" fill="#080808"/>
    <rect x="174" y="24" width="300" height="178" rx="12" fill="#080808" stroke="#FFFFFF" stroke-width="12"/>
    <rect x="174" y="24" width="300" height="178" rx="12" fill="#080808" stroke="#080808" stroke-width="4"/>
    <rect x="187" y="37" width="274" height="152" rx="6" fill="#080808" stroke="#FFFFFF" stroke-width="4"/>
    <rect x="191" y="41" width="266" height="20" rx="4" fill="#FFFFFF"/>
    <circle cx="204" cy="51" r="3.5" fill="#080808"/><circle cx="216" cy="51" r="3.5" fill="#080808"/><circle cx="228" cy="51" r="3.5" fill="#080808"/>
    <rect x="244" y="46" width="186" height="10" rx="4" fill="#FFD200" stroke="#080808" stroke-width="2"/>
    <text x="316" y="110" font-family="Arial, sans-serif" font-size="31" font-weight="900" text-anchor="end" fill="#FFFFFF">Prawn</text>
    <rect x="322" y="81" width="78" height="36" rx="7" fill="#FFD200"/>
    <text x="361" y="110" font-family="Arial, sans-serif" font-size="31" font-weight="900" text-anchor="middle" fill="#080808">Hub</text>
    <rect x="204" y="134" width="74" height="38" rx="4" fill="#FFFFFF"/>
    <rect x="287" y="134" width="74" height="38" rx="4" fill="#FFFFFF"/>
    <rect x="370" y="134" width="74" height="38" rx="4" fill="#FFFFFF"/>
    <polygon points="316,143 316,163 334,153" fill="#FFD200" stroke="#080808" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="326,158 326,184 333,178 339,189 344,186 338,175 347,174" class="c66-cursor" fill="#FFFFFF" stroke="#080808" stroke-width="3" stroke-linejoin="round" style="transform-box:view-box;transform-origin:326px 158px"/>
    <path d="M496,236 C496,214 514,208 536,208 C556,208 572,216 572,236 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>
    <path d="M496,236 C496,214 514,208 536,208 C556,208 572,216 572,236 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5" stroke-linejoin="round"/>
    <path d="M526,208 L526,222 L500,222" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M494,198 L478,186 M510,188 L504,168 M532,190 L542,172" class="c66-click" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:514px 196px"/>
    <g class="c66-prawn" style="transform-box:view-box;transform-origin:680px 150px">
      <path d="M582,84 C544,64 510,64 484,80 M586,96 C546,84 512,88 492,106" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
      <path d="M582,84 C544,64 510,64 484,80 M586,96 C546,84 512,88 492,106" fill="none" stroke="#080808" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M554,108 C554,66 608,44 662,56 C714,68 746,112 746,162 C746,184 756,200 772,208 L802,196 L798,216 L816,222 L792,232 L760,228 C734,218 714,194 708,164 C702,134 676,114 644,116 C618,118 600,134 574,132 C558,130 554,120 554,108 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/>
      <path d="M554,108 C554,66 608,44 662,56 C714,68 746,112 746,162 C746,184 756,200 772,208 L802,196 L798,216 L816,222 L792,232 L760,228 C734,218 714,194 708,164 C702,134 676,114 644,116 C618,118 600,134 574,132 C558,130 554,120 554,108 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
      <path d="M622,55 C626,80 622,102 612,118 M658,58 C666,84 662,104 650,118 M694,72 C704,96 700,116 686,128 M724,98 C734,122 728,142 712,150 M740,134 C746,154 736,174 716,178" fill="none" stroke="#FFD200" stroke-width="6" stroke-linecap="round"/>
      <path d="M622,55 C626,80 622,102 612,118 M658,58 C666,84 662,104 650,118 M694,72 C704,96 700,116 686,128 M724,98 C734,122 728,142 712,150 M740,134 C746,154 736,174 716,178" fill="none" stroke="#080808" stroke-width="2.5" stroke-linecap="round"/>
      ` + pieEye({ cx: 586, cy: 84, r: 9.5, dir: 'left' }) + `
      <path d="M612,130 L602,156 L610,168 M632,126 L622,156 L630,168" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M592,130 L560,174 L518,204 L506,200 L516,214 L530,208 L524,202" class="c66-claw" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:592px 130px"/>
      <path d="M592,130 L560,174 L518,204 L506,200 L516,214 L530,208 L524,202" class="c66-claw" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:592px 130px"/>
    </g>`
    ),

    67: buildSvg(`
      @keyframes c67-hand-l{0%{transform:translateY(-32px) rotate(-9deg) scale(1.06,0.96)} 100%{transform:translateY(30px) rotate(9deg) scale(0.98,1.05)}}
      .c67-hand-l{animation:c67-hand-l 0.5s ease-in-out infinite alternate}
      @keyframes c67-hand-r{0%{transform:translateY(-32px) rotate(9deg) scale(1.06,0.96)} 100%{transform:translateY(30px) rotate(-9deg) scale(0.98,1.05)}}
      .c67-hand-r{animation:c67-hand-r 0.5s ease-in-out infinite alternate-reverse}
      @keyframes c67-arc{0%{opacity:0.25;transform:scaleY(0.75)} 100%{opacity:1;transform:scaleY(1.2)}}
      .c67-arc{animation:c67-arc 0.25s ease-in-out infinite alternate}
    `,
    halftonePattern('c67-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.23, angle: 22 }),
    `<polygon points="-420,0 495,0 455,300 -420,300" fill="url(#c67-ht)"/>
    <polygon points="495,0 530,0 490,300 455,300" fill="#FFFFFF" opacity="0.5"/>
    <line x1="495" y1="-10" x2="455" y2="310" stroke="#080808" stroke-width="6"/>
    <text x="295" y="135" font-family="Impact,'Arial Black',sans-serif" font-weight="900" font-size="112" text-anchor="middle" fill="#FFFFFF" stroke="#080808" stroke-width="7" opacity="0.55" transform="rotate(-8 295 100)">6</text>
    <text x="665" y="145" font-family="Impact,'Arial Black',sans-serif" font-weight="900" font-size="112" text-anchor="middle" fill="#FFFFFF" stroke="#080808" stroke-width="7" opacity="0.55" transform="rotate(8 665 110)">7</text>
    <g class="c67-hand-l" style="transform-box:view-box;transform-origin:300px 168px">
      <path d="M130,156 L246,156 L246,204 L130,204 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M130,156 L246,156 L246,204 L130,204 Z" fill="#080808"/>
      <rect x="238" y="153" width="20" height="54" rx="4" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>
      <path d="M258,158 C264,130 256,108 272,104 C288,100 296,126 300,148 L368,148 C394,148 416,150 422,162 C426,170 416,176 400,176 C414,178 416,188 402,190 C410,194 406,202 388,202 L278,202 C264,202 258,186 258,158 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M268,194 L394,194 C402,194 406,198 388,202 L278,202 C270,202 266,198 268,194 Z" fill="url(#c67-ht)"/>
      <path d="M294,162 Q324,174 352,162 M376,176 L402,176 M374,190 L402,190" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      <path d="M244,164 L252,164 M244,180 L252,180 M244,196 L252,196" fill="none" stroke="#080808" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="c67-hand-r" style="transform-box:view-box;transform-origin:660px 168px">
      <path d="M830,156 L714,156 L714,204 L830,204 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round"/>
      <path d="M830,156 L714,156 L714,204 L830,204 Z" fill="#080808"/>
      <rect x="702" y="153" width="20" height="54" rx="4" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>
      <path d="M702,158 C696,130 704,108 688,104 C672,100 664,126 660,148 L592,148 C566,148 544,150 538,162 C534,170 544,176 560,176 C546,178 544,188 558,190 C550,194 554,202 572,202 L682,202 C696,202 702,186 702,158 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M692,194 L566,194 C558,194 554,198 572,202 L682,202 C690,202 694,198 692,194 Z" fill="url(#c67-ht)"/>
      <path d="M666,162 Q636,174 608,162 M584,176 L558,176 M586,190 L558,190" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      <path d="M708,164 L716,164 M708,180 L716,180 M708,196 L716,196" fill="none" stroke="#080808" stroke-width="3" stroke-linecap="round"/>
    </g>` +
    atomicStar({ cx: 486, cy: 56, r: 16, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 2.8 }) +
    `<path d="M332,74 Q346,52 360,74 M600,228 Q614,250 628,228" class="c67-arc" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:view-box;transform-origin:480px 150px"/>`
    ),

    69: buildSvg(`
      @keyframes c69-focus{0%{transform:scale(1) rotate(0deg)} 100%{transform:scale(1.04) rotate(1.6deg)}}
      .c69-focus{animation:c69-focus 0.2s steps(2,end) infinite}
      @keyframes c69-eye{0%{transform:scale(1)} 18%{transform:scale(1.7)} 30%{transform:scale(1.52)} 40%{transform:scale(1.66)} 100%{transform:scale(1.52)}}
      .c69-eye{animation:c69-eye 2.6s ease 1 forwards}
      @keyframes c69-hl{0%,38%{transform:translate(0px,0px) rotate(0deg) scale(1)} 50%{transform:translate(64px,-74px) rotate(16deg) scale(1.26)} 58%{transform:translate(61px,-70px) rotate(14deg) scale(1.22)} 72%{transform:translate(64px,-72px) rotate(15deg) scale(1.22)} 86%{transform:translate(58px,-68px) rotate(13deg) scale(1.22)} 100%{transform:translate(61px,-70px) rotate(14deg) scale(1.22)}}
      .c69-hl{animation:c69-hl 2.6s ease 1 forwards}
      @keyframes c69-hr{0%,38%{transform:translate(0px,0px) rotate(0deg) scale(1)} 50%{transform:translate(-64px,-74px) rotate(-16deg) scale(1.26)} 58%{transform:translate(-61px,-70px) rotate(-14deg) scale(1.22)} 72%{transform:translate(-64px,-72px) rotate(-15deg) scale(1.22)} 86%{transform:translate(-58px,-68px) rotate(-13deg) scale(1.22)} 100%{transform:translate(-61px,-70px) rotate(-14deg) scale(1.22)}}
      .c69-hr{animation:c69-hr 2.6s ease 1 forwards}
      @keyframes c69-brow{0%{transform:translateY(2px)} 20%{transform:translateY(-13px)} 45%{transform:translateY(-8px)} 100%{transform:translateY(-6px)}}
      .c69-brow{animation:c69-brow 2.6s ease 1 forwards}
      @keyframes c69-mouth{0%{transform:scale(0.85)} 20%{transform:scale(1.18)} 52%{transform:scale(1.08)} 68%{transform:translate(-3px,2px) scale(1.15)} 84%{transform:translate(3px,-2px) scale(1.08)} 100%{transform:scale(1.12)}}
      .c69-mouth{animation:c69-mouth 2.6s ease 1 forwards}
      @keyframes c69-arrow-l{0%{transform:rotate(-8deg) translate(-3px,2px)} 100%{transform:rotate(8deg) translate(3px,-3px)}}
      .c69-arrow-l{animation:c69-arrow-l 0.24s ease-in-out infinite alternate}
      @keyframes c69-arrow-r{0%{transform:rotate(8deg) translate(3px,-2px)} 100%{transform:rotate(-8deg) translate(-3px,3px)}}
      .c69-arrow-r{animation:c69-arrow-r 0.24s ease-in-out infinite alternate}
    `,
    halftonePattern('c69-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.23, angle: 24 }),
    `<polygon points="-420,0 240,0 160,300 -420,300" fill="url(#c69-ht)"/>
    <polygon points="720,0 1380,0 1380,300 800,300" fill="url(#c69-ht)"/>
    <g class="c69-focus" style="transform-box:view-box;transform-origin:480px 150px">` +
      focusLines({ cx: 480, cy: 150, count: 44, innerR: 130, outerR: 840, color: '#FFFFFF', opacity: 0.36, seed: 69, maxWidth: 11 }) +
    `</g>
    <path d="M336,218 L320,242 C242,202 242,98 310,58 L296,38 L352,48 L330,100 L320,80 C272,110 272,190 336,218 Z" class="c69-arrow-l" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round" style="transform-box:fill-box;transform-origin:center"/>
    <path d="M624,82 L640,58 C718,98 718,202 650,242 L664,262 L608,252 L630,200 L640,220 C688,190 688,110 624,82 Z" class="c69-arrow-r" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round" style="transform-box:fill-box;transform-origin:center"/>
    <circle cx="490" cy="160" r="108" fill="url(#c69-ht)"/>
    <circle cx="480" cy="150" r="108" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15"/>
    <circle cx="480" cy="150" r="108" fill="#FFD200" stroke="#080808" stroke-width="8"/>
    <g stroke="#080808" stroke-width="3.5" stroke-linecap="round" opacity="0.45"><line x1="464" y1="48" x2="464" y2="72"/><line x1="474" y1="44" x2="474" y2="76"/><line x1="486" y1="44" x2="486" y2="76"/><line x1="496" y1="48" x2="496" y2="72"/></g>
    <path d="M406,74 Q436,44 462,70" class="c69-brow" fill="none" stroke="#080808" stroke-width="9" stroke-linecap="round" style="transform-box:view-box;transform-origin:434px 62px"/>
    <path d="M498,70 Q524,44 554,74" class="c69-brow" fill="none" stroke="#080808" stroke-width="9" stroke-linecap="round" style="transform-box:view-box;transform-origin:526px 62px"/>
    <circle cx="436" cy="114" r="24" class="c69-eye" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" style="transform-box:view-box;transform-origin:436px 114px"/>
    <circle cx="436" cy="114" r="6.5" fill="#080808"/>
    <circle cx="524" cy="114" r="24" class="c69-eye" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" style="transform-box:view-box;transform-origin:524px 114px"/>
    <circle cx="524" cy="114" r="6.5" fill="#080808"/>
    <ellipse cx="480" cy="198" rx="26" ry="38" class="c69-mouth" fill="#080808" stroke="#FFFFFF" stroke-width="5" style="transform-box:view-box;transform-origin:480px 198px"/>` +
    sweatDrop({ x: 374, y: 78, scale: 0.9 }) +
    sweatDrop({ x: 586, y: 78, scale: 0.9 }) +
    `<path d="M346,184 C344,164 356,158 362,172 L364,152 C366,140 378,140 378,154 L380,148 C382,136 394,138 392,154 L394,154 C398,144 408,148 404,166 L402,202 C400,222 382,232 364,224 C350,218 346,200 346,184 Z" class="c69-hl" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:375px 184px"/>
    <path d="M363,168 L364,186 M377,156 L377,184 M391,158 L389,186" class="c69-hl" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round" style="transform-box:view-box;transform-origin:375px 184px"/>
    <path d="M614,184 C616,164 604,158 598,172 L596,152 C594,140 582,140 582,154 L580,148 C578,136 566,138 568,154 L566,154 C562,144 552,148 556,166 L558,202 C560,222 578,232 596,224 C610,218 614,200 614,184 Z" class="c69-hr" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round" style="transform-box:view-box;transform-origin:585px 184px"/>
    <path d="M597,168 L596,186 M583,156 L583,184 M569,158 L571,186" class="c69-hr" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round" style="transform-box:view-box;transform-origin:585px 184px"/>`
    ),

    76: buildSvg(`
      @keyframes c76-slide{0%{transform:translateX(0)} 100%{transform:translateX(72px)}}
      .c76-slide{animation:c76-slide 0.3s ease-in-out infinite alternate}
      @keyframes c76-tilt{0%{transform:rotate(-5.5deg)} 100%{transform:rotate(6.5deg)}}
      .c76-tilt{animation:c76-tilt 0.6s ease-in-out infinite alternate}
      @keyframes c76-waves{0%{opacity:0.7;transform:translateX(0) scale(0.88)} 100%{opacity:1;transform:translateX(24px) scale(1.14)}}
      .c76-waves{animation:c76-waves 0.3s ease-out infinite alternate}
    `,
    halftonePattern('c76-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 22 }),
    `<polygon points="-420,0 240,0 140,300 -420,300" fill="url(#c76-ht)"/>
    <polygon points="560,150 1380,-40 1380,340" fill="#FFFFFF" opacity="0.24"/>
    <g stroke="#080808" stroke-width="2" opacity="0.18">
      <path d="M-420,118 Q480,148 1380,96" fill="none"/><path d="M-420,136 Q480,166 1380,114" fill="none"/>
      <path d="M-420,154 Q480,184 1380,132" fill="none"/><path d="M-420,172 Q480,202 1380,150" fill="none"/>
    </g>
    <g class="c76-waves" style="transform-box:view-box;transform-origin:600px 150px">
      <path d="M626,102 Q660,150 626,198" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M664,74 Q712,150 664,226" fill="none" stroke="#080808" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M708,48 Q770,150 708,252" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round"/>
      <circle cx="772" cy="128" r="11" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/>
      <path d="M780,128 L780,90 L802,82 L802,102" fill="none" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="816" cy="196" r="11" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>
      <path d="M824,196 L824,158 L846,150 L846,170" fill="none" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>` +
      vintageNote({ x: 716, y: 84, scale: 0.9 }) +
      atomicStar({ cx: 742, cy: 204, r: 16, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 2.5 }) +
    `</g>
    <g class="c76-tilt" style="transform-box:view-box;transform-origin:400px 150px">
      <path d="M312,126 L552,126 A18,18 0 0 1 552,162 L312,162" class="c76-slide" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>
      <path d="M312,126 L552,126 A18,18 0 0 1 552,162 L312,162" class="c76-slide" fill="none" stroke="#080808" stroke-width="10" stroke-linecap="round"/>
      <path d="M418,126 L236,126 A22,22 0 0 0 236,170 L452,170" fill="none" stroke="#FFFFFF" stroke-width="19" stroke-linecap="round"/>
      <path d="M418,126 L236,126 A22,22 0 0 0 236,170 L452,170" fill="none" stroke="#080808" stroke-width="11" stroke-linecap="round"/>
      <path d="M444,158 C508,156 554,116 588,76 L588,224 C554,184 508,172 444,172 Z" fill="#080808" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>
      <ellipse cx="584" cy="150" rx="10" ry="62" fill="#FFD200" stroke="#080808" stroke-width="4"/>
    </g>`
    ),

    77: buildSvg(`
      @keyframes c77-walk{0%{transform:translate(-200px,0px)} 12%{transform:translate(-148px,-14px)} 24%{transform:translate(-96px,0px)} 36%{transform:translate(-44px,-14px)} 48%{transform:translate(8px,0px)} 60%{transform:translate(60px,-14px)} 72%{transform:translate(112px,0px)} 84%{transform:translate(164px,-14px)} 100%{transform:translate(216px,0px)}}
      .c77-walk{animation:c77-walk 2.6s ease-in-out 1 forwards}
      @keyframes c77-crutch-a{0%{transform:rotate(-15deg)} 100%{transform:rotate(17deg)}}
      .c77-crutch-a{animation:c77-crutch-a 0.32s ease-in-out infinite alternate}
      @keyframes c77-crutch-b{0%{transform:rotate(15deg)} 100%{transform:rotate(-17deg)}}
      .c77-crutch-b{animation:c77-crutch-b 0.32s ease-in-out infinite alternate}
      @keyframes c77-leg{0%{transform:rotate(-18deg)} 100%{transform:rotate(18deg)}}
      .c77-leg{animation:c77-leg 0.32s ease-in-out infinite alternate}
    `,
    halftonePattern('c77-ht', { spacing: 11, r: 2.9, fill: '#080808', opacity: 0.2, angle: 0 }),
    `<rect x="-420" y="0" width="1800" height="244" fill="url(#c77-ht)" opacity="0.55"/>
    <g fill="#080808" opacity="0.16">
      <rect x="60" y="182" width="18" height="62"/><rect x="130" y="182" width="18" height="62"/>
      <rect x="200" y="182" width="18" height="62"/><rect x="270" y="182" width="18" height="62"/>
      <rect x="690" y="182" width="18" height="62"/><rect x="760" y="182" width="18" height="62"/>
      <rect x="830" y="182" width="18" height="62"/><rect x="900" y="182" width="18" height="62"/>
      <rect x="-420" y="200" width="1800" height="10"/>
    </g>
    <rect x="-420" y="244" width="1800" height="72" fill="#080808" stroke="#FFFFFF" stroke-width="5"/>
    <rect x="-420" y="262" width="1800" height="8" fill="#FFD200"/>
    <g class="c77-walk" style="transform-box:view-box;transform-origin:480px 244px">
      <path d="M492,102 L478,242 M506,102 L478,242 M482,102 L514,102 M484,154 L504,154" class="c77-crutch-b" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:498px 104px"/>
      <path d="M492,102 L478,242 M506,102 L478,242 M482,102 L514,102 M484,154 L504,154" class="c77-crutch-b" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:498px 104px"/>
      <path d="M472,158 L466,226 L494,230 L492,242 L452,242 L452,158 Z" class="c77-leg" fill="#080808" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round" style="transform-box:view-box;transform-origin:472px 158px"/>
      <path d="M472,158 L466,226 L494,230 L492,242 L452,242 L452,158 Z" class="c77-leg" fill="#080808" stroke="#080808" stroke-width="3" stroke-linejoin="round" style="transform-box:view-box;transform-origin:472px 158px"/>
      <path d="M454,152 L498,152 L532,172 L522,194 L486,176 L460,176 Z" fill="#080808" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/>
      <path d="M516,170 L562,178 L560,206 L546,204 L512,192 Z" fill="#FFFFFF" stroke="#080808" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M524,174 L520,194 M538,176 L534,198 M550,178 L546,202" fill="none" stroke="#080808" stroke-width="3" stroke-linecap="round"/>
      <circle cx="564" cy="188" r="6" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>
      <circle cx="564" cy="198" r="5.5" fill="#FFFFFF" stroke="#080808" stroke-width="3.5"/>
      <polygon points="536,184 539,190 545,190 540,194 542,200 536,196 530,200 532,194 527,190 533,190" fill="#FFD200" stroke="#080808" stroke-width="2"/>
      <path d="M454,88 C456,74 494,74 496,88 L502,158 L452,158 Z" fill="#080808" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/>
      <path d="M454,88 C456,74 494,74 496,88 L502,158 L452,158 Z" fill="#080808"/>
      <circle cx="478" cy="50" r="25" fill="#FFFFFF" stroke="#080808" stroke-width="6"/>
      <path d="M451,45 C452,21 504,21 505,45 C492,35 464,35 451,45 Z" fill="#080808"/>
      <path d="M498,42 L519,43" fill="none" stroke="#080808" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="503" cy="54" rx="6" ry="4.5" fill="#FFFFFF" stroke="#080808" stroke-width="3"/>` +
      pieEye({ cx: 486, cy: 49, r: 4.5, dir: 'right' }) +
      `<path d="M476,59 Q487,68 497,59 Z" fill="#080808"/>
      <line x1="481" y1="60" x2="493" y2="60" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M454,104 L468,242 M470,104 L468,242 M446,104 L478,104 M450,154 L470,154" class="c77-crutch-a" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:462px 104px"/>
      <path d="M454,104 L468,242 M470,104 L468,242 M446,104 L478,104 M450,154 L470,154" class="c77-crutch-a" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="transform-box:view-box;transform-origin:462px 104px"/>
      <path d="M446,102 L478,102" class="c77-crutch-a" fill="none" stroke="#FFD200" stroke-width="6" stroke-linecap="round" style="transform-box:view-box;transform-origin:462px 104px"/>` +
      dustPuff({ cx: 432, cy: 238, scale: 0.45 }) +
    `</g>`
    ),

    83: buildSvg(`
      @keyframes c83-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c83-sun{animation:c83-sun 3.4s linear infinite}
      @keyframes c83-pour{0%{transform:rotate(-7deg)} 100%{transform:rotate(13deg)}}
      .c83-pour{animation:c83-pour 0.6s ease-in-out infinite alternate}
      @keyframes c83-lid{0%{transform:translateY(0) rotate(0deg)} 100%{transform:translateY(-3.5px) rotate(-5deg)}}
      .c83-lid{animation:c83-lid 0.14s ease-in-out infinite alternate}
      @keyframes c83-stream{0%{stroke-dashoffset:0} 100%{stroke-dashoffset:-36}}
      .c83-stream{animation:c83-stream 0.26s linear infinite}
      @keyframes c83-cup{0%{transform:rotate(-3deg) translateY(0)} 100%{transform:rotate(3deg) translateY(-2.5px)}}
      .c83-cup{animation:c83-cup 0.18s ease-in-out infinite alternate}
      @keyframes c83-steam{0%{opacity:0.5;transform:translateY(4px) scaleY(0.9)} 100%{opacity:1;transform:translateY(-9px) scaleY(1.12)}}
      .c83-steam{animation:c83-steam 0.5s ease-in-out infinite alternate}
    `,
    halftonePattern('c83-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.22, angle: 20 }),
    sunburstRays({ cx: 480, cy: 170, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c83-sun', style: 'transform-box:view-box;transform-origin:480px 170px' }) +
    `<rect x="-420" y="246" width="1800" height="62" fill="#FFFFFF" stroke="#080808" stroke-width="5"/>
    <rect x="-420" y="248" width="1800" height="60" fill="url(#c83-ht)"/>
    <g transform="translate(480,165) scale(1.15) translate(-480,-165)">
      <path d="M476,136 Q538,144 552,208" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/>
      <path d="M476,136 Q538,144 552,208" class="c83-stream" fill="none" stroke="#080808" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 10"/>
      <g class="c83-pour" style="transform-box:view-box;transform-origin:388px 124px">
        <path d="M308,112 C282,112 276,158 308,158" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round"/>
        <path d="M308,112 C282,112 276,158 308,158" fill="none" stroke="#080808" stroke-width="9" stroke-linecap="round"/>
        <path d="M428,122 L486,100 L476,142 L426,158" fill="#080808" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>
        <ellipse cx="370" cy="134" rx="64" ry="54" fill="#080808" stroke="#FFFFFF" stroke-width="7"/>
        <path d="M322,126 C322,102 342,90 364,88" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.38"/>
        <g class="c83-lid" style="transform-box:view-box;transform-origin:370px 76px">
          <ellipse cx="370" cy="76" rx="28" ry="9" fill="#FFFFFF" stroke="#080808" stroke-width="4.5"/>
          <circle cx="370" cy="62" r="10" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/>
        </g>
        <circle cx="370" cy="136" r="18" fill="#FFD200"/>
      </g>
      <g class="c83-cup" style="transform-box:view-box;transform-origin:558px 236px">
        <path d="M538,170 Q524,140 542,116 Q558,94 542,68" class="c83-steam" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="transform-box:fill-box;transform-origin:center"/>
        <path d="M578,170 Q592,140 574,116 Q558,94 574,68" class="c83-steam" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" style="animation-delay:-0.25s;transform-box:fill-box;transform-origin:center"/>
        <path d="M602,202 C626,202 626,236 600,236" fill="none" stroke="#080808" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M510,194 L604,194 C600,236 580,248 557,248 C534,248 514,236 510,194 Z" fill="#FFFFFF" stroke="#080808" stroke-width="6" stroke-linejoin="round"/>
        <path d="M566,198 L598,198 C595,232 578,242 560,244 Z" fill="url(#c83-ht)"/>
        <ellipse cx="557" cy="254" rx="64" ry="10" fill="#080808" stroke="#FFFFFF" stroke-width="3.5"/>
      </g>
    </g>`
    ),

    88: buildSvg(`
      @keyframes c88-sun{0%{transform:rotate(0deg)} 100%{transform:rotate(22.5deg)}}
      .c88-sun{animation:c88-sun 3.4s linear infinite}
      @keyframes c88-wobble-a{0%{transform:skewX(-13deg) scale(1.08,0.9)} 50%{transform:skewX(0deg) scale(0.94,1.1)} 100%{transform:skewX(13deg) scale(1.08,0.9)}}
      .c88-wobble-a{animation:c88-wobble-a 0.42s ease-in-out infinite alternate}
      @keyframes c88-wobble-b{0%{transform:skewX(-13deg) scale(1.08,0.9)} 50%{transform:skewX(0deg) scale(0.94,1.1)} 100%{transform:skewX(13deg) scale(1.08,0.9)}}
      .c88-wobble-b{animation:c88-wobble-b 0.42s ease-in-out infinite alternate-reverse}
      @keyframes c88-top-a{0%{transform:translateX(-9px) rotate(-9deg)} 50%{transform:translateX(0px) translateY(-4px) rotate(0deg)} 100%{transform:translateX(9px) rotate(9deg)}}
      .c88-top-a{animation:c88-top-a 0.42s -0.1s ease-in-out infinite alternate}
      @keyframes c88-top-b{0%{transform:translateX(-9px) rotate(-9deg)} 50%{transform:translateX(0px) translateY(-4px) rotate(0deg)} 100%{transform:translateX(9px) rotate(9deg)}}
      .c88-top-b{animation:c88-top-b 0.42s -0.1s ease-in-out infinite alternate-reverse}
      @keyframes c88-arc{0%{opacity:0.2;transform:scale(0.82)} 100%{opacity:1;transform:scale(1.16)}}
      .c88-arc{animation:c88-arc 0.21s ease-in-out infinite alternate}
    `,
    halftonePattern('c88-ht', { spacing: 11, r: 3.1, fill: '#080808', opacity: 0.24, angle: 24 }),
    `<polygon points="-420,0 240,0 140,300 -420,300" fill="url(#c88-ht)"/>
    <polygon points="720,0 1380,0 1380,300 820,300" fill="url(#c88-ht)"/>` +
    sunburstRays({ cx: 480, cy: 170, count: 16, r: 840, color: '#FFFFFF', opacity: 0.22, cls: 'c88-sun', style: 'transform-box:view-box;transform-origin:480px 170px' }) +
    `<ellipse cx="326" cy="238" rx="138" ry="36" fill="url(#c88-ht)"/>
    <ellipse cx="315" cy="226" rx="138" ry="36" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13"/>
    <ellipse cx="315" cy="226" rx="138" ry="36" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
    <ellipse cx="315" cy="222" rx="100" ry="20" fill="#D5DBE5" stroke="#080808" stroke-width="3.5"/>
    <g class="c88-wobble-a" style="transform-box:view-box;transform-origin:315px 218px">
      <path d="M224,214 C222,166 244,116 276,110 L354,110 C386,116 408,166 406,214 Q390,225 374,214 Q358,225 342,214 Q326,225 315,214 Q304,225 288,214 Q272,225 256,214 Q240,225 224,214 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round"/>
      <path d="M224,214 C222,166 244,116 276,110 L354,110 C386,116 408,166 406,214 Q390,225 374,214 Q358,225 342,214 Q326,225 315,214 Q304,225 288,214 Q272,225 256,214 Q240,225 224,214 Z" fill="#080808" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
      <path d="M248,198 C248,162 260,128 276,120" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <path d="M284,202 C284,164 290,132 296,120 M315,204 L315,120 M346,202 C346,164 340,132 334,120" fill="none" stroke="#FFD200" stroke-width="4.5" stroke-linecap="round"/>
      <g class="c88-top-a" style="transform-box:view-box;transform-origin:315px 110px">
        <path d="M284,114 C279,96 298,88 315,90 C332,88 351,96 346,114 Q315,122 284,114 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="315" cy="80" r="12" fill="#FFD200" stroke="#080808" stroke-width="4"/><circle cx="311" cy="76" r="3.5" fill="#FFFFFF"/>
        <path d="M315,68 Q322,54 334,56" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>
    <ellipse cx="656" cy="238" rx="138" ry="36" fill="url(#c88-ht)"/>
    <ellipse cx="645" cy="226" rx="138" ry="36" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13"/>
    <ellipse cx="645" cy="226" rx="138" ry="36" fill="#FFFFFF" stroke="#080808" stroke-width="5.5"/>
    <ellipse cx="645" cy="222" rx="100" ry="20" fill="#D5DBE5" stroke="#080808" stroke-width="3.5"/>
    <g class="c88-wobble-b" style="transform-box:view-box;transform-origin:645px 218px">
      <path d="M554,214 C552,166 574,116 606,110 L684,110 C716,116 738,166 736,214 Q720,225 704,214 Q688,225 672,214 Q656,225 645,214 Q634,225 618,214 Q602,225 586,214 Q570,225 554,214 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="11" stroke-linejoin="round"/>
      <path d="M554,214 C552,166 574,116 606,110 L684,110 C716,116 738,166 736,214 Q720,225 704,214 Q688,225 672,214 Q656,225 645,214 Q634,225 618,214 Q602,225 586,214 Q570,225 554,214 Z" fill="#080808" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
      <path d="M578,198 C578,162 590,128 606,120" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <path d="M614,202 C614,164 620,132 626,120 M645,204 L645,120 M676,202 C676,164 670,132 664,120" fill="none" stroke="#FFD200" stroke-width="4.5" stroke-linecap="round"/>
      <g class="c88-top-b" style="transform-box:view-box;transform-origin:645px 110px">
        <path d="M614,114 C609,96 628,88 645,90 C662,88 681,96 676,114 Q645,122 614,114 Z" fill="#FFFFFF" stroke="#080808" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="645" cy="80" r="12" fill="#FFD200" stroke="#080808" stroke-width="4"/><circle cx="641" cy="76" r="3.5" fill="#FFFFFF"/>
        <path d="M645,68 Q652,54 664,56" fill="none" stroke="#080808" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>` +
    sparkle4({ cx: 480, cy: 162, r: 16, fill: '#FFFFFF', stroke: '#080808', strokeWidth: 2.8, cls: 'c88-arc', style: 'transform-box:view-box;transform-origin:480px 162px' }) +
    `<path d="M194,132 Q174,162 194,192" class="c88-arc" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:185px 162px"/>
    <path d="M766,132 Q786,162 766,192" class="c88-arc" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" style="transform-box:view-box;transform-origin:775px 162px"/>`
    )
  };

  const SCENES = {};
  Object.keys(RAW_SCENES).forEach((key) => {
    const markup = prepNakkasSvg(RAW_SCENES[key]);
    SCENES[key] = function () {
      return markup;
    };
  });

  class CalloutController {
    constructor(overlayEl, onExit) {
      this.overlayEl = overlayEl;
      this.onExit = typeof onExit === 'function' ? onExit : null;
      this.exitTimer = null;
      this.cleanupTimer = null;
      this.activeStrip = null;
    }

    hasCallout(num) {
      return Boolean(SCENES[num]);
    }

    show(num) {
      if (!this.overlayEl || !SCENES[num]) return;
      this.clear();

      this.overlayEl.classList.add('is-active');
      const strip = document.createElement('div');
      strip.className = 'callout-strip';
      strip.dataset.calloutNum = String(num);
      strip.innerHTML = `
        <div class="callout-strip__stage">
          ${SCENES[num]()}
          <div class="callout-strip__gleam"></div>
          <div class="callout-strip__flash"></div>
        </div>
      `;

      this.overlayEl.appendChild(strip);
      this.activeStrip = strip;

      this.exitTimer = setTimeout(() => {
        if (this.activeStrip === strip) {
          this.overlayEl.classList.remove('is-active');
          strip.classList.add('is-exiting');
          if (this.onExit) {
            this.onExit();
          }
        }
      }, 2850);

      this.cleanupTimer = setTimeout(() => {
        if (this.activeStrip === strip) {
          this.clear();
        }
      }, 3180);
    }

    clear() {
      if (this.exitTimer !== null) {
        clearTimeout(this.exitTimer);
        this.exitTimer = null;
      }
      if (this.cleanupTimer !== null) {
        clearTimeout(this.cleanupTimer);
        this.cleanupTimer = null;
      }
      if (this.overlayEl) {
        this.overlayEl.classList.remove('is-active');
      }
      if (this.activeStrip && this.activeStrip.parentNode) {
        this.activeStrip.parentNode.removeChild(this.activeStrip);
      }
      this.activeStrip = null;
    }
  }

  app.Callouts = SCENES;
  app.CalloutController = CalloutController;
})(window.BingoApp);
