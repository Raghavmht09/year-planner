// The living shore for the Moontide look: one photograph, moved by a small water shader.
// make(host) returns set(level, animate) and time('day' | 'night'). Without WebGL it shows the still photograph.
const Shore = (() => {
  // ---- The living shore: her photograph, moved by real water maths -------------------------------
  const EDGE = [185,186,186,187,188,189,191,192,193,194,195,196,196,196,196,195,194,193,192,190,189,188,187,187,187,187,187,187,187,187,187,186,185,184,183,181,178,176,173,170,168,165,164,162,161,160,159,158,156,154,152,149,146,142,138,134,130,126,122,118,115,112,108,105,101,98,94,90,87,84,81,79,76,73,71,68,66,63,61,59,58,56,54,52,50,48,45,43,41,40,39,38,38,39,39,40,41,41,42,43,43,43,43,43,43,43,43,44,44,44,45,45,46,47,49,51,53,55,58,61,64,67,69,72,74,77,80,83,86,90,94,99,103,108,112,116,119,121,123,124,125,126,128,130,133,137,141,144,147,150,152,155,157,160,163,167,171,174,178,181,183,185,187,189,191,194,196,198,201,203,205,207,209,211,212,215,217,219,221,223,224,225,226,225,225,224,222,221,219,218,216,215,213,212,211,209,207,206,204,202,200,197,195,191,188,184,178,172,166,161,155,150,146,142,140,138,137,135,134,133,132,132,132,132,132,133,133,133,132,131,130,128,128,129,131,133,137,142,148,154,159,163,168,172,176,179,182,186,189,192,195,198,200,201,203,204]; // where the foam ends, read from the photograph
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;uniform sampler2D img,edge,words,pool;uniform vec2 cell;uniform float stir;uniform vec2 res;uniform float t,night,moon,run,wetTo,sheen,say;uniform vec4 win;uniform vec3 sw;
  float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float shore(float x){return (360.+230.*texture2D(edge,vec2(clamp(x,.002,.998),.5)).r)/736.;}
  float hi(vec2 q){vec2 c=texture2D(pool,q).rg;return (c.r*65280.+c.g*255.)/65535.-.5;}
  float web(vec2 v){float c=1.;vec2 i=v;for(int k=0;k<4;k++){float q=t*.22*(1.-3.5/float(k+1));i=v+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(v.x/(sin(i.x+q)/.005),v.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
  void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;vec2 uv=win.xy+s*win.zw;float S=shore(uv.x);
    float side=.82+.36*n(vec2(uv.x*3.1,2.)),breath=sin(t*.42+uv.x*3.)*.6+sin(t*.27+uv.x*7.)*.4;
    float R=run*side+max(0.,.76-S)*clamp(run/.2,0.,1.)*.95+.016+breath*.010,d=S+R-uv.y;               // above 0 is water, below 0 is sand
    // the water: her photograph, drawn down the beach by the tide and bent by the surface
    float w=smoothstep(0.,.16,d);vec2 q=uv*vec2(1.777,1.)*9.,flow=vec2(n(q+vec2(t*.16,t*.11))-.5,n(q.yx+vec2(-t*.13,t*.15)+7.)-.5);
    vec2 sl=stir*vec2(hi(s+vec2(cell.x,0.))-hi(s-vec2(cell.x,0.)),hi(s+vec2(0.,cell.y))-hi(s-vec2(0.,cell.y)));vec2 wu=sl*.16*smoothstep(0.,.07,d)+vec2(uv.x,uv.y-R*pow(clamp(1.-d/(S+R),0.,1.),1.12))+flow*.0085*w;vec3 sand=texture2D(img,clamp(uv,.001,.999)).rgb,c=sand;
    // wet sand: darker, with a soft shine, and lace left by the foam
    float far=S+wetTo*side+max(0.,.76-S)*clamp(wetTo/.2,0.,1.)*.95-uv.y,wet=smoothstep(-.012,.03,far)*step(uv.y,1.)*step(0.,uv.y-S);
    vec2 g=uv*vec2(1.777,1.);float shine=smoothstep(.35,.8,n(g*vec2(5.,16.)+flow*.4));
    c=mix(c,c*vec3(.935,.895,.905),wet*(.35+.65*sheen));c+=vec3(.10,.085,.085)*wet*sheen*shine;
    float la=abs(n(g*34.+flow)-.5)+abs(n(g*71.)-.5)*.5;c=mix(c,vec3(1.,.965,.955),wet*(1.-smoothstep(.02,.10,la))*smoothstep(.45,1.,sheen)*.55);
    // words, pressed into the damp sand
    vec2 px=1./res;vec2 ts=s+(vec2(n(g*240.),n(g*240.+9.))-.5)*px*1.3;float a0=texture2D(words,ts).a,a1=texture2D(words,ts-px*vec2(1.6,2.2)).a,a2=texture2D(words,ts+px*vec2(1.6,2.2)).a;
    c*=1.-say*(.25*a0+.26*clamp(a0-a1,0.,1.));c+=say*vec3(.20,.17,.16)*clamp(a0-a2,0.,1.)*.25+say*vec3(.22,.19,.18)*clamp(a1-a0,0.,1.)*.8;
    c*=1.-.16*exp(-max(0.,-d)/.007);                            // the wave's own small shadow
    // the next wave, still out in the water and on its way in: a lit crest, a darker trough behind it, and foam as it nears the sand
    float cr=d-sw.x-(n(vec2(uv.x*2.6+sw.z*7.3,t*.05))-.5)*.10-(n(vec2(uv.x*9.,sw.z+t*.1))-.5)*.022,wd=.016+.030*sw.x,cb=sw.y*exp(-pow(cr/wd,2.)),ct=sw.y*exp(-pow((cr-wd*2.6)/(wd*2.),2.)),cf=sw.y*exp(-pow((cr+wd*1.7)/(wd*1.3),2.));
    wu.y+=(cb*.022-ct*.012)*smoothstep(0.,.05,d);wu.x+=cb*(n(vec2(uv.x*14.,t*.3))-.5)*.02;
    vec3 wc=texture2D(img,clamp(wu,.001,.999)).rgb;wc*=1.-ct*.17-cf*.07;wc+=vec3(1.,.985,.96)*cb*.15;
    float fo=smoothstep(.30,.02,sw.x)*cb*smoothstep(.34,.66,n(vec2(g.x*42.,cr*95.+t*.5))*.6+n(g*88.+flow)*.5);wc=mix(wc,vec3(1.,.975,.965),clamp(fo*1.15,0.,.9));float deep=smoothstep(.14,.5,d),k=clamp(web(mod(wu*vec2(1.777,1.)*13.,6.2832)-250.),0.,1.);
    wc+=vec3(1.,.98,.94)*k*.13*deep*(1.-.6*night);
    wc+=vec3(1.,.985,.96)*clamp(dot(sl,vec2(-.62,-.78))*3.4,-.22,.6)*smoothstep(0.,.07,d);float film=smoothstep(0.,.005,d)*mix(.90,1.,smoothstep(.0,.09,d));c=mix(c,wc,uv.y<S?smoothstep(0.,.005,d):film);
    // evening, and the moon only once the day is full
    float L=dot(c,vec3(.3,.59,.11));vec3 dusk=mix(vec3(L),pow(c,vec3(1.32,1.34,1.26)),.94)*vec3(.80,.77,.83);float Ln=dot(pow(c,vec3(1.7)),vec3(.3,.59,.11));vec3 nc=mix(vec3(Ln),pow(c,vec3(1.72,1.66,1.5)),.84)*vec3(.56,.60,.74)+vec3(.012,.013,.032);
    c=mix(c,mix(dusk,nc,moon),night);
    vec2 m=vec2(win.x+win.z*.80,win.y+win.w*.25),r=(win.xy+s*win.zw-m)*vec2(1308.,736.);float Q=win.w*736.*.105;
    r+=flow*vec2(1.6,1.)+vec2(sin(r.y*.11+t*.55)*.8,sin(r.x*.07+t*.4)*.5);float a=length(r)/Q,x=r.x*.9+r.y*.35,y=r.y*.9-r.x*.35,lim=mix(.86,-1.04,moon)*sqrt(max(0.,Q*Q-y*y));
    float on=night*smoothstep(0.,.35,moon),face=(1.-smoothstep(.93,1.06,a))*smoothstep(-3.,5.,x-lim),mar=smoothstep(.3,.8,n(r/Q*1.9+3.3))*.55+n(r/Q*5.)*.2;
    c=mix(c,mix(vec3(1.,.965,.93),vec3(.90,.83,.84),mar)*(1.02-.10*a*a),face*.93*on);c+=vec3(.80,.66,.74)*exp(-a*a*.2)*.3*on*(.3+.7*moon)*(1.-face);
    float path=exp(-pow(r.x/(Q*(.62+max(0.,r.y)/Q*.12)),2.))*smoothstep(0.,Q*2.,r.y)*w;c+=vec3(1.,.9,.86)*path*pow(n(vec2(uv.x*38.+sin(t*.3),uv.y*120.-t*.45)),2.6)*.62*on*moon*(1.-face)*smoothstep(0.,.1,d);
    gl_FragColor=vec4(c,1.);}`;
  const WORDS = ['You showed up today', 'Steady as the tide', 'The shore is yours', 'Little by little, like the sea', 'Rest now, the day is full', 'You kept your word to yourself'];
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  // level: 0 to 1, how full the day is. time: 'day' or 'night'. words: the line left in the sand when a day is full.
  function make(host, { level = 0, time = 'day', words = WORDS[new Date().getDate() % WORDS.length], moonY = .25 } = {}) {
    host.innerHTML = `<canvas role="img" aria-label="Clear shallow water over pink sand, seen from above" style="width:100%;height:100%;display:block"></canvas>`;
    const cv = host.firstChild, gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) { host.innerHTML = `<img src="/sea/shore.webp" alt="Clear shallow water over pink sand" style="width:100%;height:100%;object-fit:cover">`; return { set() {}, time() {}, drop() {} }; }
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS.replace('win.w*.25', `win.w*${moonY.toFixed(3)}`))); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (const k of ['img', 'edge', 'words', 'res', 't', 'night', 'moon', 'run', 'wetTo', 'sheen', 'say', 'win', 'pool', 'cell', 'stir', 'sw']) u[k] = gl.getUniformLocation(P, k);
    const tex = (unit, ...src) => { gl.activeTexture(gl.TEXTURE0 + unit); const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ...src); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return o; };
    tex(1, gl.LUMINANCE, 256, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(EDGE)); gl.uniform1i(u.img, 0); gl.uniform1i(u.edge, 1); gl.uniform1i(u.words, 2); gl.uniform1i(u.pool, 3);
    // A small pool of water that remembers every touch. Height solver from Subframe Motion's "Ripple memory" (MIT, see THIRD_PARTY.md)
    let gw = 0, gh = 0, hNow, hWas, hNext, bytes, poolTex = null, calmAt = 0, owed = 0, lastSim = 0;
    const size = () => { const a = host.clientWidth / host.clientHeight || 2, w = a > 1 ? 168 : 104, h = Math.round(w / a); if (w === gw && h === gh) return; gw = w; gh = h; hNow = new Float32Array(w * h); hWas = new Float32Array(w * h); hNext = new Float32Array(w * h); bytes = new Uint8Array(w * h * 4); };
    const poke = (x, y, force = .3, r = 2.6) => { size(); const X = x * gw, Y = y * gh, R = Math.ceil(r * 3); for (let j = Math.max(1, Y - R | 0); j < Math.min(gh - 1, Y + R); j++) for (let i = Math.max(1, X - R | 0); i < Math.min(gw - 1, X + R); i++) { const e = Math.exp(-((i - X) ** 2 + (j - Y) ** 2) / (r * r)) * force; hNow[j * gw + i] += e; hWas[j * gw + i] += e; } calmAt = performance.now() + 5200; };
    const ripple = now => { const on = now < calmAt; gl.uniform1f(u.stir, on ? Math.min(1, (calmAt - now) / 900) : 0); if (!on) { if (gw && lastSim) { hNow.fill(0); hWas.fill(0); } lastSim = 0; return; } owed += Math.min(.08, lastSim ? (now - lastSim) / 1000 : .016) * 78; lastSim = now; for (let n = Math.min(7, owed | 0); n > 0; n--, owed--) { for (let y = 1; y < gh - 1; y++) for (let x = 1, i = y * gw + 1; x < gw - 1; x++, i++) hNext[i] = (2 * hNow[i] - hWas[i] + .44 * (hNow[i - 1] + hNow[i + 1] + hNow[i - gw] + hNow[i + gw] - 4 * hNow[i])) * .9935; const s = hWas; hWas = hNow; hNow = hNext; hNext = s; }
      for (let i = 0; i < hNow.length; i++) { const v = Math.round(Math.max(0, Math.min(1, hNow[i] * .75 + .5)) * 65535); bytes[i * 4] = v >> 8; bytes[i * 4 + 1] = v & 255; bytes[i * 4 + 3] = 255; } if (poolTex) gl.deleteTexture(poolTex); poolTex = tex(3, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes); gl.uniform2f(u.cell, 1.2 / gw, 1.2 / gh); };
    let wt = null, raf = 0, ready = false, seen = true, last = 0, wave = null, ease = 1; const now0 = performance.now(), lv = { a: level, b: level, t: 0, T: 1 }, nt = { a: +(time === 'night'), b: +(time === 'night'), t: 0, T: 1 };
    const at = (o, now) => { const k = Math.max(0, Math.min(1, (now - o.t) / o.T)); return o.a + (o.b - o.a) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); };
    const write = () => { // the line is drawn once at the size of the scene, then pressed into the sand by the shader
      const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = cv.width, H = c.height = cv.height, k = W / host.clientWidth, slim = host.clientWidth < 620, fs = (slim ? 27 : 40) * k; x.font = `400 ${fs}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      let lines = [words]; const room = W * (slim ? .8 : .46); if (x.measureText(words).width > room) { const p = words.split(' '); let best = 1, d = 1e9; for (let i = 1; i < p.length; i++) { const e = Math.abs(x.measureText(p.slice(0, i).join(' ')).width - x.measureText(p.slice(i).join(' ')).width); if (e < d) { d = e; best = i; } } lines = [p.slice(0, best).join(' '), p.slice(best).join(' ')]; }
      x.filter = `blur(${1.1 * k}px)`; lines.forEach((l, i) => x.fillText(l, W * (slim ? .5 : .73), H * (slim ? .93 : .905) - (lines.length - 1 - i) * fs * 1.16)); if (wt) gl.deleteTexture(wt); wt = tex(2, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
    const draw = now => {
      const w = host.clientWidth, h = host.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5); if (!w) return; if (!wt || cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); gl.viewport(0, 0, cv.width, cv.height); write(); }
      const p = at(lv, now), N = at(nt, now), full = lv.b >= .999, moon = Math.max(0, Math.min(1, (p - .67) / .33)) * (full || p > .67 ? 1 : 0), A = 1308 / 736, a = w / h, ww = Math.min(1, a / A) * .96, hh = ww * A / a;
      // by day she stands on the sand and the sea comes to her; by night the view drifts out to the moon
      let run = .012 * p, wetTo = .02, sheen = 0, say = 0;
      if (wave) { const s = (now - wave.t) / 1000, up = 3.1, hold = .5, down = 5.6, f = s < up ? 1 - (1 - s / up) ** 2.4 : s < up + hold ? 1 : Math.max(0, 1 - ((s - up - hold) / down)); run += wave.h * (f * f * (3 - 2 * f) * .35 + f * .65); wetTo = wave.h * (s < up ? 1 - (1 - s / up) ** 2.4 : 1); sheen = Math.max(wave.big ? .3 : 0, 1 - Math.max(0, s - up) / (wave.big ? 15 : 9)); say = wave.big && s > up ? 1 : 0; if (!wave.big) sheen *= s < 12 ? 1 : 0; }
      // everyday waves keep coming in by themselves. They stay small, so the big one still means a good thing was done
      const sw = calm() ? { pos: 1, out: 0, run: 0, wet: 0, seed: 0 } : Swell.at(now), busy = wave && now - wave.t < 11000 ? 0 : 1, little = (full && !N ? .058 : .128 - .040 * p); ease += (busy - ease) * .05; const rr = .012 * p + little * sw.run * ease; run = Math.max(run, rr); if (sw.wet * ease > .02) { wetTo = Math.max(wetTo, little * Math.min(1, sw.wet * 1.25) * ease); sheen = Math.max(sheen, sw.wet * .75 * ease); } gl.uniform3f(u.sw, sw.pos, sw.out * ease * (1 - .25 * N), sw.seed % 50);
      ripple(now); say *= (1 - N) * (full ? 1 : 0); gl.uniform2f(u.res, cv.width, cv.height); gl.uniform1f(u.t, calm() ? 20 : now / 1000 + 20); gl.uniform1f(u.night, N); gl.uniform1f(u.moon, moon); gl.uniform1f(u.run, run); gl.uniform1f(u.wetTo, wetTo); gl.uniform1f(u.sheen, sheen); gl.uniform1f(u.say, say); gl.uniform4f(u.win, (1 - ww) * (a < 1 ? .74 : .5), (1 - hh) * (1 - N * p), ww, hh); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = now => { raf = 0; if (!ready || !cv.isConnected) return; const drew = now - last > 30; if (drew) { last = now; draw(now); } if (seen && !calm() && !document.hidden) raf = requestAnimationFrame(loop); else if (!drew) wake(); }, wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const label = () => cv.setAttribute('aria-label', lv.b < .999 ? 'Clear shallow water over pink sand, seen from above' : nt.b ? 'A full moon reflected in the sea' : `A wave has drawn back and left these words in the sand: ${words}`);
    const settled = () => { wave = { t: performance.now() - 6e4, h: REACH(), big: true }; }, REACH = () => host.clientWidth < 620 ? .27 : .25;
    const spot = e => { const r = host.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }; let px = 0, py = 0;
    cv.addEventListener('pointerdown', e => { if (calm()) return; const [x, y] = spot(e); px = x; py = y; poke(x, y, .34); wake(); });
    cv.addEventListener('pointermove', e => { if (calm() || (e.pointerType === 'mouse' && !e.buttons && Math.random() > .5)) return; const [x, y] = spot(e), m = Math.hypot(x - px, y - py); if (m < .035) return; px = x; py = y; poke(x, y, e.buttons ? .16 : .05, 2.2); wake(); });
    if (level >= .999) settled(); label();
    const im = new Image(); im.onload = async () => { try { await document.fonts.load('400 40px Marcellus'); } catch {} tex(0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ready = true; wake(); }; im.src = '/sea/shore.webp';
    new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(host); new ResizeObserver(wake).observe(host); document.addEventListener('visibilitychange', wake);
    return {
      set(v, animate = true) { const now = performance.now(), from = at(lv, now), go = animate && !calm(); Object.assign(lv, { a: go ? from : v, b: v, t: now, T: go ? 1400 + 3200 * Math.abs(v - from) : 1 }); if (v < .999) wave = null; if (v >= .999) go ? wave = { t: now, h: REACH(), big: true } : settled(); else if (go && v > from + .01) wave = { t: now, h: .045 + .05 * v, big: false }; label(); last = 0; wake(); },
      time(v, animate = true) { const now = performance.now(), go = animate && !calm(); Object.assign(nt, { a: go ? at(nt, now) : +(v === 'night'), b: +(v === 'night'), t: now, T: go ? 1500 : 1 }); label(); last = 0; wake(); }, words,
      // a drop in the water above whatever was touched on the page
      drop(x) { if (calm()) return; const r = host.getBoundingClientRect(), X = Math.max(.08, Math.min(.92, (x - r.left) / r.width)); poke(X, .2, .46, 3.4); setTimeout(() => { poke(X, .2, .2, 2.8); wake(); }, 260); last = 0; wake(); }
    };
  }
  return { make, WORDS };
})();
