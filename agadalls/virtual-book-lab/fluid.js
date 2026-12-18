/* VIRTUAL BOOK LAB — fluid background
 * Real-time 2D incompressible fluid (stable-fluids / Navier–Stokes) in WebGL2.
 * The cursor drags a "hand" through the water: velocity + a soft dye trail, vorticity for swirls,
 * and a display pass with refraction, a faint caustic net and surface highlights.
 * Sits behind everything (pointer-events:none); input is read from window.
 * Method: Jos Stam, "Stable Fluids" (1999); pass structure follows the public-domain-style
 * GPU formulation popularised by Pavel Dobryakov's WebGL-Fluid-Simulation (MIT). Code written for this project.
 */
(function () {
  'use strict';
  var root = document.getElementById('wave');
  if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var cv = document.createElement('canvas');
  cv.id = 'fluid';
  var gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return;
  if (!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return;
  root.appendChild(cv);

  var mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
  var Q = { sim: mobile ? 80 : 112, dye: mobile ? 224 : 320, scale: mobile ? .38 : .5 };
  var CFG = { densityDiss: 2.6, velocityDiss: 2.4, pressure: .7, iters: mobile ? 14 : 18, curl: 8, radius: .2, force: 2800 };

  /* ---------- GL helpers ---------- */
  var VS = '#version 300 es\nprecision highp float;out vec2 vUv,vL,vR,vT,vB;uniform vec2 uTexel;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;vL=p-vec2(uTexel.x,0.);vR=p+vec2(uTexel.x,0.);vT=p+vec2(0.,uTexel.y);vB=p-vec2(0.,uTexel.y);gl_Position=vec4(p*2.-1.,0.,1.);}';
  var HEAD = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;\n';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null } return s }
  function prog(fs) {
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, HEAD + fs); if (!v || !f) return null;
    var p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null }
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm) }
    return { p: p, u: u };
  }
  var P = {
    splat: prog('uniform sampler2D uTarget;uniform float uAsp;uniform vec3 uColor;uniform vec2 uPoint;uniform float uR;void main(){vec2 d=vUv-uPoint;d.x*=uAsp;o=vec4(texture(uTarget,vUv).rgb+exp(-dot(d,d)/uR)*uColor,1.);}'),
    adv: prog('uniform sampler2D uVel,uSrc;uniform float uDt,uDiss;void main(){vec2 c=vUv-uDt*texture(uVel,vUv).xy*uTexel;o=texture(uSrc,c)/(1.+uDiss*uDt);}'.replace('uniform sampler2D', 'uniform vec2 uTexel;uniform sampler2D')),
    curl: prog('uniform sampler2D uVel;void main(){float L=texture(uVel,vL).y,R=texture(uVel,vR).y,T=texture(uVel,vT).x,B=texture(uVel,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}'),
    vort: prog('uniform sampler2D uVel,uCurl;uniform float uCurlK,uDt;void main(){float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=uCurlK*C;f.y*=-1.;vec2 v=texture(uVel,vUv).xy+f*uDt;o=vec4(clamp(v,-900.,900.),0.,1.);}'),
    div: prog('uniform sampler2D uVel;void main(){float L=texture(uVel,vL).x,R=texture(uVel,vR).x,T=texture(uVel,vT).y,B=texture(uVel,vB).y;vec2 C=texture(uVel,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}'),
    prs: prog('uniform sampler2D uP,uD;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;o=vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.);}'),
    grad: prog('uniform sampler2D uP,uVel;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;o=vec4(texture(uVel,vUv).xy-vec2(R-L,T-B),0.,1.);}'),
    clr: prog('uniform sampler2D uT;uniform float uV;void main(){o=uV*texture(uT,vUv);}'),
    show: prog([
      'uniform sampler2D uDye,uVel;uniform float uTime,uAsp,uDark;uniform vec3 uBg,uC1,uC2;',
      'float Hh(vec2 u){vec3 d=texture(uDye,u).rgb;return(d.r+d.g+d.b)*.3333;}',
      /* smooth drifting colour field, no shapes: bright base, one cool and one warm region */
      'vec3 field(vec2 p,float t){',
      '  float a=.5+.5*sin(p.x*1.9+t*.06+sin(p.y*2.3-t*.045)*1.3);',
      '  float b=.5+.5*sin(p.y*2.1-t*.05+sin(p.x*1.7+t*.035)*1.2);',
      '  vec3 base=mix(uBg,vec3(1.),uDark>.5?0.:.55);',
      '  vec3 col=mix(base,uC2,smoothstep(.1,.9,a)*.92);',
      '  col=mix(col,uC1,smoothstep(.15,.95,b)*smoothstep(-.45,.45,p.y*-1.+.05)*.85);',
      '  col=mix(col,vec3(1.),(uDark>.5?.0:.3)*smoothstep(.5,1.,a*.6+b*.5));',
      '  return col;}',
      'float ridge(vec2 p,float t){float a=sin(p.x*3.1+t+sin(p.y*2.3-t*.7)*1.7),b=sin(p.y*3.7-t*.8+sin(p.x*2.9+t*.6)*1.5);return 1.-abs(a*b);}',
      'void main(){',
      '  vec2 uv=vUv;float hl=Hh(vL),hr=Hh(vR),ht=Hh(vT),hb=Hh(vB),hc=Hh(uv);',
      '  vec2 g=clamp(vec2(hr-hl,ht-hb),-.05,.05);vec2 vel=texture(uVel,uv).xy;',
      '  vec2 ru=uv+g*.35+clamp(vel*.0002,-.012,.012);',
      '  vec2 p=vec2((ru.x-.5)*uAsp,ru.y-.5);',
      '  vec3 col=field(p,uTime);',
      '  vec2 q=p*2.6;float cs=pow(ridge(q,uTime*.32)*ridge(q*1.65+vec2(3.1,-uTime*.03),-uTime*.26),5.);',
      '  col+=vec3(1.)*cs*mix(.025,.19,smoothstep(0.,.04,hc*3.))*(uDark>.5?.55:1.);',
      '  vec3 dye=texture(uDye,uv).rgb;float m=max(dye.r,max(dye.g,dye.b));',
      '  col=mix(col,dye/max(m,1e-3),smoothstep(0.,.5,hc*3.)*.3);',
      '  vec3 n=normalize(vec3(-g*3.2,1.));float sp=pow(max(dot(n,normalize(normalize(vec3(-.4,.55,.7))+vec3(0.,0.,1.))),0.),70.)*min(1.,length(g)*9.);',
      '  col+=sp*.32;col+=clamp(dot(g,vec2(-.6,.8))*1.4,-.01,.05);',
      '  o=vec4(clamp(col,0.,1.),1.);}'
    ].join('\n'))
  };
  for (var k in P) if (!P[k]) return;

  function bind(pr) { gl.useProgram(pr.p); return pr.u }
  function fbo(w, h, filt) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t: t, f: f, w: w, h: h, tx: [1 / w, 1 / h], at: function (i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); return i } };
  }
  function dbl(w, h, filt) { var a = fbo(w, h, filt), b = fbo(w, h, filt); return { r: a, w: b, swap: function () { var x = this.r; this.r = this.w; this.w = x } } }
  function res(r) { var a = innerWidth / innerHeight; if (a < 1) a = 1 / a; var mn = Math.round(r), mx = Math.round(r * a); return innerWidth > innerHeight ? [mx, mn] : [mn, mx] }
  function blit(t) { if (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.w, t.h) } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height) } gl.drawArrays(gl.TRIANGLES, 0, 3) }

  var vel, dye, prs, dv, cr, aspect = 1;
  function init() {
    cv.width = Math.max(240, Math.round(innerWidth * Q.scale)); cv.height = Math.max(240, Math.round(innerHeight * Q.scale));
    aspect = innerWidth / innerHeight;
    var s = res(Q.sim), d = res(Q.dye);
    vel = dbl(s[0], s[1], gl.LINEAR); dye = dbl(d[0], d[1], gl.LINEAR); prs = dbl(s[0], s[1], gl.NEAREST); dv = fbo(s[0], s[1], gl.NEAREST); cr = fbo(s[0], s[1], gl.NEAREST);
  }
  gl.bindVertexArray(gl.createVertexArray());
  init();
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(init, 200) });

  /* ---------- colours from the page theme (smoothly eased) ---------- */
  var probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'; document.body.appendChild(probe);
  var px = document.createElement('canvas'); px.width = px.height = 1; var pc = px.getContext('2d', { willReadFrequently: true });
  function rgb(v) { try { probe.style.color = v; var c = getComputedStyle(probe).color; pc.fillStyle = '#ff00ff'; pc.fillStyle = c; pc.clearRect(0, 0, 1, 1); pc.fillRect(0, 0, 1, 1); var d = pc.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255] } catch (e) { return [.9, .9, .95] } }
  var tgt = { bg: [.9, .9, .95], c1: [.95, .8, .88], c2: [.82, .8, .96], c3: [.72, .78, .94], dark: 0 }, cur = JSON.parse(JSON.stringify(tgt)), first = true;
  function readTheme() { tgt.bg = rgb('var(--bg)'); tgt.c1 = rgb('var(--w1)'); tgt.c2 = rgb('var(--w2)'); tgt.c3 = rgb('var(--w3)'); tgt.dark = document.documentElement.dataset.dark === '1' ? 1 : 0; if (first) { cur = JSON.parse(JSON.stringify(tgt)); first = false } }
  readTheme();
  new MutationObserver(function () { [0, 120, 400, 800].forEach(function (ms) { setTimeout(readTheme, ms) }) }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-dark', 'style'] });
  function ease(a, b, k) { for (var i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k }

  /* ---------- input: cursor / finger moves through the water ---------- */
  var last = null, pal = 0;
  function dyeColor() { pal += .37; var m = .5 + .5 * Math.sin(pal), a = tgt.c1, b = tgt.c3, boost = tgt.dark ? .9 : 1.25; return [(a[0] * m + b[0] * (1 - m)) * .05 * boost, (a[1] * m + b[1] * (1 - m)) * .05 * boost, (a[2] * m + b[2] * (1 - m)) * .05 * boost] }
  function radius() { var r = CFG.radius / 100; return aspect > 1 ? r * aspect : r }
  function splat(x, y, dx, dy, col) {
    var u = bind(P.splat); gl.uniform1f(u.uAsp, aspect); gl.uniform2f(u.uPoint, x, y); gl.uniform1f(u.uR, radius());
    gl.uniform1i(u.uTarget, vel.r.at(0)); gl.uniform3f(u.uColor, dx, dy, 0); blit(vel.w); vel.swap();
    gl.uniform1i(u.uTarget, dye.r.at(0)); gl.uniform3f(u.uColor, col[0], col[1], col[2]); blit(dye.w); dye.swap();
  }
  function move(cx, cy) {
    var t = performance.now(), m = Math.min(innerWidth, innerHeight);
    if (last && t - last.t < 400) {
      var dx = (cx - last.cx) / m * CFG.force, dy = -(cy - last.cy) / m * CFG.force;
      dx = Math.max(-700, Math.min(700, dx)); dy = Math.max(-700, Math.min(700, dy));
      if (Math.abs(dx) + Math.abs(dy) > .5) splat(cx / innerWidth, 1 - cy / innerHeight, dx, dy, dyeColor());
    }
    last = { cx: cx, cy: cy, t: t };
  }
  addEventListener('pointermove', function (e) { move(e.clientX, e.clientY) }, { passive: true, capture: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) move(t.clientX, t.clientY) }, { passive: true, capture: true });
  addEventListener('pointerdown', function (e) { last = { cx: e.clientX, cy: e.clientY, t: performance.now() }; splat(e.clientX / innerWidth, 1 - e.clientY / innerHeight, 0, 0, dyeColor()) }, { passive: true, capture: true });
  addEventListener('pointerleave', function () { last = null });

  /* a slow, unattended current keeps the water alive when nobody is touching it */
  var idleAt = 0;
  function idle(t) { if (t < idleAt) return; idleAt = t + 6000 + Math.random() * 5000; var x = .15 + Math.random() * .7, y = .15 + Math.random() * .7, a = Math.random() * 6.283, f = 30 + Math.random() * 40; splat(x, y, Math.cos(a) * f, Math.sin(a) * f, dyeColor()) }

  /* ---------- loop ---------- */
  var t0 = performance.now(), prev = t0, acc = 0, nf = 0, shown = false, lowCount = 0, dead = false;
  function step(dt) {
    var u = bind(P.curl); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uVel, vel.r.at(0)); blit(cr);
    u = bind(P.vort); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uVel, vel.r.at(0)); gl.uniform1i(u.uCurl, cr.at(1)); gl.uniform1f(u.uCurlK, CFG.curl); gl.uniform1f(u.uDt, dt); blit(vel.w); vel.swap();
    u = bind(P.div); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uVel, vel.r.at(0)); blit(dv);
    u = bind(P.clr); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uT, prs.r.at(0)); gl.uniform1f(u.uV, CFG.pressure); blit(prs.w); prs.swap();
    u = bind(P.prs); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uD, dv.at(0));
    for (var i = 0; i < CFG.iters; i++) { gl.uniform1i(u.uP, prs.r.at(1)); blit(prs.w); prs.swap() }
    u = bind(P.grad); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1i(u.uP, prs.r.at(0)); gl.uniform1i(u.uVel, vel.r.at(1)); blit(vel.w); vel.swap();
    u = bind(P.adv); gl.uniform2fv(u.uTexel, vel.r.tx); gl.uniform1f(u.uDt, dt);
    gl.uniform1i(u.uVel, vel.r.at(0)); gl.uniform1i(u.uSrc, vel.r.at(0)); gl.uniform1f(u.uDiss, CFG.velocityDiss); blit(vel.w); vel.swap();
    gl.uniform1i(u.uVel, vel.r.at(0)); gl.uniform1i(u.uSrc, dye.r.at(1)); gl.uniform1f(u.uDiss, CFG.densityDiss); blit(dye.w); dye.swap();
  }
  function draw(now) {
    var u = bind(P.show); gl.uniform2fv(u.uTexel, dye.r.tx); gl.uniform1i(u.uDye, dye.r.at(0)); gl.uniform1i(u.uVel, vel.r.at(1));
    gl.uniform1f(u.uTime, (now - t0) / 1000); gl.uniform1f(u.uAsp, aspect); gl.uniform1f(u.uDark, cur.dark);
    gl.uniform3fv(u.uBg, cur.bg); gl.uniform3fv(u.uC1, cur.c1); gl.uniform3fv(u.uC2, cur.c2); blit(null);
  }
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    if (document.hidden) { prev = now; return }
    var raw = now - prev; prev = now; var dt = Math.min(raw / 1000, 1 / 30);
    var k = 1 - Math.exp(-dt * 5); ease(cur.bg, tgt.bg, k); ease(cur.c1, tgt.c1, k); ease(cur.c2, tgt.c2, k); cur.dark += (tgt.dark - cur.dark) * k;
    idle(now); step(dt); draw(now);
    if (!shown) { shown = true; cv.classList.add('on') }
    /* adapt: if the device cannot keep ~30fps, shrink the simulation once, then give up gracefully */
    acc += raw; nf++;
    if (nf === 90) { var avg = acc / nf; acc = 0; nf = 0;
      if (avg > 38) { lowCount++; if (lowCount === 1) { Q.sim = Math.round(Q.sim * .7); Q.dye = Math.round(Q.dye * .7); Q.scale *= .8; init() } else if (lowCount >= 3) { dead = true; cv.classList.remove('on'); document.documentElement.classList.add('fluid-off') } } else lowCount = Math.max(0, lowCount - 1) }
  }
  requestAnimationFrame(frame);
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; cv.classList.remove('on') });
  window.__fluid = { splat: splat, cfg: CFG, q: Q };
})();
