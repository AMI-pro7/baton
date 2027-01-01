// Рисовальщик: все фигуры считаются на видеокарте как гладкие контуры, поэтому края ровные на любом экране. Один вызов на слой.
const VS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; layout(location=5) in vec4 e;
uniform vec2 R; out vec2 p; flat out vec4 A,B,C,D,E;
void main(){ float m=e.y*2.6+1.5; vec2 h=a.zw+m; p=q*h; A=a;B=b;C=c;D=d;E=e; vec2 w=vec2(p.x*b.x-p.y*b.y,p.x*b.y+p.y*b.x)+a.xy; gl_Position=vec4(w/R*2.-1.,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 p; flat in vec4 A,B,C,D,E; out vec4 o;
void main(){ float s; vec2 h=A.zw;
 if(B.w<.5){ vec2 k=abs(p)-h+B.z; s=length(max(k,0.))+min(max(k.x,k.y),0.)-B.z; if(E.z>0.) s=abs(s+E.z*.5)-E.z*.5; }
 else if(B.w<1.5){ float l=length(p); s=abs(l-h.x+E.z*.5)-E.z*.5; float an=atan(p.x,p.y); if(an<0.) an+=6.2831853; s=max(s,(an-E.w)*max(l,1.)); }
 else { float an=atan(p.y,p.x); s=(length(p)-h.x*(.82+.18*cos(an*E.w)))*.86; }
 vec4 c=mix(C,D,clamp(p.y/max(h.y,1.)*.5+.5,0.,1.)); float al=clamp(.5-s,0.,1.)*c.a; float g=E.x*exp(-max(s,0.)*2.6/max(E.y,.01));
 o=vec4(c.rgb*al+c.rgb*g*(1.-al),al); }`;
const TV = `#version 300 es
layout(location=0) in vec2 a; layout(location=1) in vec4 c; uniform vec2 R; out vec4 k; void main(){ k=c; gl_Position=vec4(a/R*2.-1.,0,1); }`;
const TF = `#version 300 es
precision mediump float; in vec4 k; out vec4 o; void main(){ o=vec4(k.rgb*k.a,k.a); }`;
const QV = `#version 300 es
layout(location=0) in vec2 q; out vec2 v; void main(){ v=q*.5+.5; gl_Position=vec4(q,0,1); }`;
// Небо каждой игры: мягкие переливы трёх цветов, при желании звёзды.
const BF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 a,b,c; uniform vec4 u; uniform float asp;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 p=vec2(v.x,v.y*asp); float t=u.x; vec2 q=p*1.7+vec2(0,u.y*.35);
 float w=n(q+vec2(t*.05,-t*.03)); float f=n(q*1.3+w*1.8+vec2(-t*.04,t*.06)); float g=n(q*2.3-f*1.5);
 vec3 k=mix(a,b,smoothstep(.15,.85,v.y*.55+f*.5)); k=mix(k,c,smoothstep(.52,.95,f*.62+g*.42)*u.w);
 if(u.z>0.){ for(int i=0;i<2;i++){ float z=14.+float(i)*13.; vec2 s=(p+vec2(0,u.y*(.25+.25*float(i))))*z; vec2 id=floor(s); float r=h(id+float(i)*7.3); vec2 c2=fract(s)-.5-(vec2(h(id+1.7),h(id+3.1))-.5)*.7; k+=u.z*smoothstep(.07*r,.0,length(c2))*step(.72,r)*(.6+.4*sin(t*2.+r*40.)); } }
 k+=(h(v*917.+t)-.5)*.014; o=vec4(k,1); }`;
// Последний проход: расщепление цвета при ударе, перемотка, вспышка, затемнение краёв.
const PF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec4 x; uniform vec4 f; uniform vec4 z;
float h(float n){ return fract(sin(n*91.7)*4758.5); }
void main(){ vec2 p=(v-.5)*z.x+.5+z.yz; float rw=x.y;
 if(rw>0.){ float b=floor(p.y*46.+x.w*19.); float j=h(b+floor(x.w*24.)); p.x+=(j-.5)*.10*rw*step(.62,j); p.y+=rw*.012*sin(x.w*60.); }
 vec2 d=(p-.5)*x.x*.05; vec3 k=vec3(texture(T,p+d).r,texture(T,p).g,texture(T,p-d).b);
 if(rw>0.){ k+=rw*.07*sin(v.y*900.); k=mix(k,k*vec3(.75,1.05,1.3),rw*.7); }
 float l=dot(k,vec3(.3,.59,.11)); k=mix(k,vec3(l)*vec3(.82,.86,1.),x.z); k=mix(k,f.rgb,f.a);
 vec2 e=v-.5; k*=1.-dot(e,e)*z.w; o=vec4(k,1); }`;
const prog = (gl, v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p) || 'shader'); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
const N = 24, MAX = 6000, TM = 24000;
const cache = new Map();
export function col(h, a = 1) { let c = cache.get(h); if (!c) { const v = parseInt(h.slice(1), 16); cache.set(h, (c = [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255])); } return [c[0], c[1], c[2], a]; }
export const al = (c, a) => [c[0], c[1], c[2], a];
export const lerp = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, (p[3] ?? 1) + ((q[3] ?? 1) - (p[3] ?? 1)) * k];
export function hsl(h, s, l, a = 1) { h = ((h % 360) + 360) % 360; const k = (n) => (n + h / 30) % 12, m = s * Math.min(l, 1 - l), f = (n) => l - m * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4), a]; }

export class Pen {
  constructor(canvas, opt = {}) {
    this.cv = canvas; this.opt = opt; this.data = new Float32Array(MAX * N); this.tri = new Float32Array(TM * 6); this.n = this.m = 0; this.w = this.h = 0; this.fx = {};
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.init(); this.lost = false; this.w = 0; });
    this.init();
  }
  init() {
    const gl = (this.gl = this.cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'default', preserveDrawingBuffer: !!this.opt.keep })); if (!gl) throw Error('webgl2');
    this.sh = prog(gl, VS, FS); this.tp = prog(gl, TV, TF); this.bp = prog(gl, QV, BF); this.pp = prog(gl, QV, PF);
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.qa = gl.createVertexArray(); gl.bindVertexArray(this.qa); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ia = gl.createVertexArray(); gl.bindVertexArray(this.ia); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, N * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    this.ta = gl.createVertexArray(); gl.bindVertexArray(this.ta); this.tb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferData(gl.ARRAY_BUFFER, this.tri.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
    gl.bindVertexArray(null);
  }
  size(w, h) {
    if (w === this.w && h === this.h) return; const gl = this.gl; this.w = this.cv.width = w; this.h = this.cv.height = h;
    for (const k of ['fb', 'rf']) if (this[k]) gl.deleteFramebuffer(this[k]); if (this.rb) gl.deleteRenderbuffer(this.rb); if (this.tx) gl.deleteTexture(this.tx);
    this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    this.rf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.rf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tx, 0);
    this.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, w, h);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rb);
  }
  // Поле шириной 100; y растёт вверх; cy = какая высота мира видна у нижнего края.
  begin(cy = 0, cx = 0, zoom = 1) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.w, this.h); this.k = (this.w / 100) * zoom; this.ox = this.w / 2 - (50 + cx) * this.k; this.oy = this.h * (1 - zoom) * 0.45 - cy * this.k; this.H = (this.h / this.w) * 100; this.n = this.m = 0; }
  sky(a, b, c, t, y = 0, stars = 0, mixc = 1) { const gl = this.gl, { p, u } = this.bp; gl.disable(gl.BLEND); gl.useProgram(p); gl.uniform3fv(u.a, a.slice(0, 3)); gl.uniform3fv(u.b, b.slice(0, 3)); gl.uniform3fv(u.c, c.slice(0, 3)); gl.uniform4f(u.u, t, y, stars, mixc); gl.uniform1f(u.asp, this.h / this.w); gl.bindVertexArray(this.qa); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  flush() {
    const gl = this.gl; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (this.m) { gl.useProgram(this.tp.p); gl.uniform2f(this.tp.u.R, this.w, this.h); gl.bindVertexArray(this.ta); gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.tri.subarray(0, this.m * 6)); gl.drawArrays(gl.TRIANGLES, 0, this.m); this.m = 0; }
    if (this.n) { gl.useProgram(this.sh.p); gl.uniform2f(this.sh.u.R, this.w, this.h); gl.bindVertexArray(this.ia); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.n * N)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); this.n = 0; }
  }
  put(x, y, hw, hh, cs, sn, rad, type, c, c2, glow, gs, bw, ex) {
    if (this.m) this.flush(); if (this.n >= MAX) this.flush(); const k = this.k, i = this.n++ * N, d = this.data; c2 ??= c;
    d[i] = x * k + this.ox; d[i + 1] = y * k + this.oy; d[i + 2] = hw * k; d[i + 3] = hh * k; d[i + 4] = cs; d[i + 5] = sn; d[i + 6] = rad * k; d[i + 7] = type;
    d[i + 8] = c2[0]; d[i + 9] = c2[1]; d[i + 10] = c2[2]; d[i + 11] = c2[3] ?? 1; d[i + 12] = c[0]; d[i + 13] = c[1]; d[i + 14] = c[2]; d[i + 15] = c[3] ?? 1; d[i + 16] = glow; d[i + 17] = glow ? gs * k : 0; d[i + 18] = bw * k; d[i + 19] = ex;
  }
  // c — верх, c2 — низ
  dot(x, y, r, c, glow = 0, gs = r, c2) { this.put(x, y, r, r, 1, 0, r, 0, c, c2, glow, gs, 0, 0); }
  box(x, y, w, h, rad, c, a = 0, glow = 0, gs = 4, c2, bw = 0) { this.put(x, y, w / 2, h / 2, Math.cos(a), Math.sin(a), Math.min(rad, w / 2, h / 2), 0, c, c2, glow, gs, bw, 0); }
  ring(x, y, r, w, c, glow = 0, gs = 4, part = 1, a = 0) { this.put(x, y, r, r, Math.cos(a), Math.sin(a), r, 1, c, null, glow, gs, w, part >= 1 ? 9 : part * 6.2831853); }
  star(x, y, r, n, c, a = 0, glow = 0, gs = 4, c2) { this.put(x, y, r, r, Math.cos(a), Math.sin(a), r, 2, c, c2, glow, gs, 0, n); }
  line(x0, y0, x1, y1, w, c, glow = 0, gs = 4, c2) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1e-6; this.put((x0 + x1) / 2, (y0 + y1) / 2, w / 2, l / 2 + w / 2, dy / l, -dx / l, w / 2, 0, c, c2, glow, gs, 0, 0); }
  v(x, y, c) { const i = this.m++ * 6, t = this.tri; t[i] = x * this.k + this.ox; t[i + 1] = y * this.k + this.oy; t[i + 2] = c[0]; t[i + 3] = c[1]; t[i + 4] = c[2]; t[i + 5] = c[3] ?? 1; }
  quad(ax, ay, bx, by, cx, cy, dx, dy, c, c2 = c) { if (this.n || this.m > TM - 6) this.flush(); this.v(ax, ay, c); this.v(bx, by, c); this.v(cx, cy, c2); this.v(ax, ay, c); this.v(cx, cy, c2); this.v(dx, dy, c2); }
  // Показ на экран. off — сдвиг картинки при пролистывании ленты, доля высоты.
  show(off = 0, clear = true) {
    this.flush(); const gl = this.gl, f = this.fx, { p, u } = this.pp;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.rf); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (clear) { gl.viewport(0, 0, this.w, this.h); gl.clearColor(0.02, 0.02, 0.04, 1); gl.clear(gl.COLOR_BUFFER_BIT); } gl.viewport(0, Math.round(off * this.h), this.w, this.h); gl.disable(gl.BLEND); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx);
    gl.uniform4f(u.x, f.split ?? 0, f.rew ?? 0, f.gray ?? 0, f.t ?? 0); gl.uniform4f(u.f, ...(f.flash ?? [1, 1, 1]).slice(0, 3), f.fa ?? 0); gl.uniform4f(u.z, 1 / (1 + (f.zoom ?? 0)), f.sx ?? 0, f.sy ?? 0, f.vig ?? 0.55);
    gl.bindVertexArray(this.qa); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
