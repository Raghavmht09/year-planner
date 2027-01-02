// The living mountain for the Mountain look: one photograph of Kanchenjunga, lit and wrapped in mist by a small shader.
// make(host) returns set(level, animate), time('day' | 'night') and drop(x). Without WebGL it shows the still photograph.
const Peak = (() => {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  // light.webp: red is sky, green is the rock the sun really reaches, blue is cloud
  const FS = `precision highp float;uniform sampler2D img,map,words,path,air;uniform vec2 res,cell;uniform float t,night,moon,lv,say,full,stir,puff;uniform vec4 win,box;
  float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 v){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(v);v=mat2(1.6,1.2,-1.2,1.6)*v+3.1;a*=.5;}return s;}
  float bl(vec2 v){float a=.5,s=0.;for(int i=0;i<5;i++){float q=abs(n(v)*2.-1.);s+=a*(1.-q*q);v=mat2(1.6,1.2,-1.2,1.6)*v+3.1;a*=.48;}return s*.78;}
  void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res,uv=win.xy+s*win.zw,g=uv*vec2(1.594,1.);
    vec3 p=texture2D(img,uv).rgb,m=texture2D(map,uv).rgb;float sky=texture2D(map,uv-vec2(0.,.0013)).r,sun=m.g,L=dot(p,vec3(.3,.59,.11));
    // ---- morning: the gold starts on the summit and comes down the face as the day fills
    float ln=mix(.325,.64,smoothstep(0.,1.,lv)),rough=(fb(g*9.)-.5)*.09,lit=sun*(1.-smoothstep(ln-.045,ln+.03,uv.y+rough));
    float body=mix(L,L*.52+.05,sun);                                        // what sunlit rock looks like before the sun finds it
    vec3 shade=pow(vec3(body),vec3(1.02))*vec3(1.05,1.17,1.38)*1.20+vec3(.025,.045,.075),gold=mix(vec3(L),p,.86);gold=pow(gold,vec3(.86,.89,.93))*vec3(1.13,1.08,1.07);
    vec3 day=mix(shade,gold,lit);float far=smoothstep(.34,.78,uv.y);float open=texture2D(air,s).r*stir;day=mix(day,vec3(.62,.70,.79),(far*.60+.05)*(1.-.62*open));day+=(p-vec3(.24,.27,.40))*vec3(1.5,1.15,.9)*m.b*.55*far;
    float k=clamp((uv.y+.02)/.46,0.,1.);vec3 sd=mix(vec3(.36,.55,.74),vec3(.72,.80,.85),smoothstep(0.,.62,k));sd=mix(sd,vec3(1.,.86,.70),smoothstep(.45,1.,k)*(.62+.38*lv));
    float ci=fb(g*vec2(2.1,7.)+vec2(t*.006,uv.x*1.3));sd=mix(sd,vec3(1.,.95,.89),smoothstep(.48,.80,ci)*.55);
    // ---- night: starlight first, then the moon finds the snow once the day is full
    float snow=mix(L*.9,L*1.12,sun);vec3 nt=pow(vec3(snow),vec3(1.25))*vec3(.54,.64,.84)*(.46+.16*lv)+vec3(.018,.028,.062);
    nt=mix(nt,pow(vec3(snow),vec3(1.12))*vec3(.80,.88,1.04)*(.50+.62*sun)+vec3(.02,.03,.065),moon);nt=mix(nt,vec3(.10,.14,.25)*(1.+.7*moon),far*.55);
    vec3 sn=mix(vec3(.030,.043,.092),vec3(.135,.175,.275),pow(k,1.5))*(1.+.35*moon);
    vec2 st=g*vec2(95.),id=floor(st),f=fract(st)-.5;float r=h(id),on=step(.945-.03*lv,r);vec2 o=vec2(h(id+7.)-.5,h(id+13.)-.5)*.6;float tw=.72+.28*sin(t*(.5+r*1.3)+r*60.);
    float star=on*smoothstep(.17*(.35+h(id+3.)),0.,length(f-o))*tw*(1.-.8*k*k)*(1.-.35*moon);sn+=vec3(.92,.94,1.)*star*(.35+.65*h(id+5.));
    vec2 mc=win.xy+win.zw*vec2(box.z,box.w),q=(uv-mc)*vec2(1.594,1.);float Q=win.w*.088,a=length(q)/Q;
    float lim=mix(.9,-1.04,moon)*sqrt(max(0.,1.-pow((q.y*.9-q.x*.35)/Q,2.)))*Q,face=(1.-smoothstep(.95,1.03,a))*smoothstep(-.006,.008,q.x*.9+q.y*.35-lim)*smoothstep(0.,.3,moon),mar=smoothstep(.32,.78,fb(q/Q*1.5+3.7));
    sn=mix(sn,mix(vec3(1.,.985,.95),vec3(.72,.75,.81),mar*.8)*(1.02-.10*a*a),face);sn+=vec3(.48,.56,.78)*(exp(-a*a*.16)*.34+exp(-a*.55)*.16)*moon*(1.-face);
    vec3 c=mix(mix(day,nt,night),mix(sd,sn,night),sky);
    // snow blowing from the summit, into the light
    vec2 pl=(uv-vec2(.497,.279))*vec2(1.594,1.);float w=.006+pl.x*.20,ax=pl.y+pl.x*.16-(fb(vec2(pl.x*9.-t*.10,3.))-.5)*pl.x*.5,plume=step(0.,pl.x)*exp(-pow(ax/w,2.))*exp(-pl.x*6.5)*smoothstep(.22,.75,fb(vec2(pl.x*16.-t*.30,ax*26.+4.)))*(.25+.75*lv);
    c=mix(c,mix(vec3(1.,.93,.80),vec3(.62,.70,.88)*(.35+.65*moon),night),clamp(plume,0.,1.)*.8);
    c+=vec3(1.,.72,.38)*exp(-dot(pl,pl)*40.)*.13*full*(1.-night);
    // words, left in high cloud
    vec2 wn=(vec2(fb(g*26.+t*.02),fb(g*26.+9.))-.5)*.010;float wa=texture2D(words,s+wn*.16).a;c=mix(c,vec3(1.,.985,.95),wa*(.80+.20*fb(g*14.))*say);
    // ---- mist: it sinks as good things are done, and parts around a finger
    vec2 e=texture2D(air,s).rg;float clear=e.r*stir;vec2 push=stir*vec2(texture2D(air,s+vec2(cell.x,0.)).r-texture2D(air,s-vec2(cell.x,0.)).r,texture2D(air,s+vec2(0.,cell.y)).r-texture2D(air,s-vec2(0.,cell.y)).r);
    vec2 v=g+push*.10;float top=mix(.470,.715,lv);vec2 dr=vec2(t*.016,t*.004);float zd=1./max(.16,uv.y-top+.30+push.y*.10);
    vec2 v3=vec2((v.x-.797)*zd,zd*1.02)*2.1+vec2(7.,0.)+dr;vec2 wp=vec2(fb(v3*.9),fb(v3*.9+5.2))-.5;v3+=wp*.9;
    float a1=mix(fb(v3),bl(v3*.72+2.),.62),a2=mix(fb(v3+vec2(-.16,.13)),bl((v3+vec2(-.16,.13))*.72+2.),.62),b1=fb(v*vec2(2.3,5.4)+wp-dr*1.3+11.);
    float D=smoothstep(top-.075,top+.105,uv.y+(a1-.5)*.24),D2=smoothstep(top-.20,top+.16,uv.y+(b1-.5)*.50)*.46*smoothstep(.40,.66,b1+.12);
    float dens=clamp(max(D,D2+D*.6),0.,1.)*(1.-sky*.55);float ed=smoothstep(0.,.30,clear)*(1.-.45*smoothstep(.55,1.,clear)),wisp=smoothstep(.04,1.02,clear*1.05+((a1-.46)*2.1+(fb(v3*1.7+3.)-.5)*1.5)*ed);dens*=1.-wisp*.80;dens=clamp(dens+length(push)*.55*D,0.,1.)*(.97);
    float rel=clamp((a1-a2)*2.3+.18+a1*.62,0.,1.),depth=smoothstep(top-.02,top+.34,uv.y);
    vec3 md=mix(vec3(.69,.755,.84),mix(vec3(.965,.95,.94),vec3(1.,.90,.79),.35+.5*lv),rel*.85+.10);md=mix(md,vec3(.90,.925,.955),depth*.55);
    vec3 mn=mix(vec3(.060,.082,.145),mix(vec3(.17,.22,.36),vec3(.56,.64,.82),moon),rel*.9);mn=mix(mn,vec3(.088,.115,.185)*(1.+1.3*moon),depth*.55);
    // ---- the way up: a thread of light, with a lamp at each camp
    vec2 pu=(uv-vec2(.27,.24))/vec2(.26,.52);vec3 tr=vec3(0.);if(pu.x>0.&&pu.x<1.&&pu.y>0.&&pu.y<1.)tr=texture2D(path,pu).rgb;float done=smoothstep(.012,-.012,tr.r-max(.05,lv)),hide=1.-dens*.80;
    c=mix(c,mix(vec3(1.,.985,.93),vec3(1.,.80,.52),night),tr.g*done*hide*.92);c+=vec3(1.,.62,.28)*tr.b*done*hide*mix(.10,.30,night);
    c=mix(c,mix(md,mn,night),dens);
    vec3 glow=vec3(0.);LAMPS
    c=mix(c+glow*night*(1.-.45*dens),c*(1.-clamp(glow.r,0.,1.)*.35)+glow*vec3(.62,.44,.24),1.-night);
    c+=(h(gl_FragCoord.xy+fract(t))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
  // The way up follows the real north-west ridge in the photograph
  const WAY = [[.283, .712], [.3, .67], [.3205, .632], [.3315, .594], [.3325, .566], [.35, .549], [.3725, .53], [.3895, .487], [.41, .4605], [.42, .4245], [.441, .3945], [.456, .3665], [.465, .336], [.483, .3092], [.495, .2812]];
  const LAMP = [[0, .9], [.335, 1], [.665, 1], [1, 1.15]], WORDS = ['You kept climbing', 'Step by step, you are here', 'The summit is yours', 'Look how far you can see', 'Steady feet, clear sky', 'One day, fully climbed'];
  const line = (() => { const o = [], n = WAY.length; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 14; k++) { const t = k / 14, p = j => WAY[Math.max(0, Math.min(n - 1, i + j))], f = a => { const [A, B, C, D] = [p(-1)[a], p(0)[a], p(1)[a], p(2)[a]]; return .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }; o.push([f(0), f(1)]); } o.push(WAY[n - 1]); let d = 0; return o.map((q, i) => { if (i) d += Math.hypot((q[0] - o[i - 1][0]) * 1.594, q[1] - o[i - 1][1]); return [...q, d]; }).map((q, i, z) => [q[0], q[1], q[2] / d]); })();
  const where = s => line.find(q => q[2] >= s - 1e-6) || line.at(-1);
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, f = x => x.toFixed(4);
  const lamps = LAMP.map(([s, z]) => { const [x, y] = where(s); return `{vec2 d=(uv-vec2(${f(x)},${f(y)}))*vec2(1.594,1.);float o=smoothstep(${f(s - .03)},${f(s + .005)},lv+.006),r=dot(d,d);glow+=vec3(1.,.74,.42)*o*${f(z)}*(exp(-r*26000.)*1.25+exp(-r*1900.)*.42+exp(-r*170.)*.13);}`; }).join('') + 'if(puff>0.){vec2 d=(uv-box.xy)*vec2(1.594,1.);float r=dot(d,d);glow+=vec3(1.,.82,.55)*puff*(exp(-r*16000.)*1.2+exp(-r*900.)*.5);}';
  function make(host, { level = 0, time = 'day', lift = 0, words = WORDS[new Date().getDate() % WORDS.length] } = {}) {
    host.innerHTML = '<canvas role="img" style="width:100%;height:100%;display:block"></canvas>';
    const cv = host.firstChild, gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) { host.innerHTML = `<img src="/peak/dawn.webp" alt="Kanchenjunga at sunrise, above the clouds" style="width:100%;height:100%;object-fit:cover">`; return { set() {}, time() {}, drop() {} }; }
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS.replace('LAMPS', lamps))); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (const k of ['img', 'map', 'words', 'path', 'air', 'res', 'cell', 't', 'night', 'moon', 'lv', 'say', 'full', 'stir', 'puff', 'win', 'box']) u[k] = gl.getUniformLocation(P, k);
    const tex = (unit, ...src) => { gl.activeTexture(gl.TEXTURE0 + unit); const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ...src); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return o; };
    ['img', 'map', 'words', 'path', 'air'].forEach((k, i) => gl.uniform1i(u[k], i));
    let pathTex = null; const drawWay = px => { // the way up: red is how far along, green is the line, blue is its glow
      const W = Math.round(.26 * px), H = Math.round(W * 668 / 532), z = W / 532, pen = fn => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; fn(x); return x.getImageData(0, 0, W, H).data; }, X = q => [(q[0] - .27) / .26 * W, (q[1] - .24) / .52 * H];
      const go = x => { x.beginPath(); line.forEach((q, i) => i ? x.lineTo(...X(q)) : x.moveTo(...X(q))); x.stroke(); };
      const R = pen(x => { x.lineWidth = Math.max(9, 22 * z); x.lineCap = 'butt'; for (let i = line.length - 1; i; i--) { const v = Math.round(line[i][2] * 255); x.strokeStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(...X(line[i - 1])); x.lineTo(...X(line[Math.min(line.length - 1, i + 1)])); x.stroke(); } }), G = pen(x => { x.strokeStyle = '#fff'; x.lineWidth = Math.max(1.1, 1.5 * z); go(x); }), B = pen(x => { x.strokeStyle = '#fff'; x.filter = `blur(${6 * z}px)`; x.lineWidth = 7 * z; go(x); }), d = new Uint8Array(W * H * 4); for (let i = 0; i < d.length; i += 4) { d[i] = R[i]; d[i + 1] = G[i]; d[i + 2] = B[i]; d[i + 3] = 255; } if (pathTex) gl.deleteTexture(pathTex); pathTex = tex(3, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); };
    // The air remembers where a finger has been: it is pushed aside, drifts on the wind and closes again
    let gw = 0, gh = 0, now_, next_, bytes, airTex = null, stirAt = 0, lastSim = 0, vx = 0, vy = 0;
    const size = () => { const a = host.clientWidth / host.clientHeight || 2, w = a > 1 ? 120 : 76, hh = Math.round(w / a); if (w === gw && hh === gh) return; gw = w; gh = hh; now_ = new Float32Array(w * hh); next_ = new Float32Array(w * hh); bytes = new Uint8Array(w * hh * 4); };
    const brush = (x, y, force, r) => { size(); const X = x * gw, Y = y * gh, R = Math.ceil(r * 2.4); for (let j = Math.max(1, Y - R | 0); j < Math.min(gh - 1, Y + R); j++) for (let i = Math.max(1, X - R | 0); i < Math.min(gw - 1, X + R); i++) { const k = j * gw + i; now_[k] = Math.min(1, now_[k] + Math.exp(-((i - X) ** 2 + ((j - Y) * 1.75) ** 2) / (r * r)) * force); } stirAt = performance.now() + 7000; };
    const stir = now => { const on = now < stirAt; gl.uniform1f(u.stir, on ? Math.min(1, (stirAt - now) / 1200) : 0); if (!on) { if (gw && lastSim) now_.fill(0); lastSim = 0; return; } const dt = Math.min(.06, lastSim ? (now - lastSim) / 1000 : .016); lastSim = now; vx *= .94; vy *= .94; const sx = (1.1 + vx) * dt, sy = vy * dt, fade = Math.exp(-dt * .48);
      for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const X = Math.max(0, Math.min(gw - 1.01, x - sx)), Y = Math.max(0, Math.min(gh - 1.01, y - sy)), i = X | 0, j = Y | 0, a = X - i, b = Y - j, k = j * gw + i, v = (now_[k] * (1 - a) + now_[k + 1] * a) * (1 - b) + (now_[k + gw] * (1 - a) + now_[k + gw + 1] * a) * b, q = y * gw + x; next_[q] = (v + ((now_[q - 1] + now_[q + 1] + now_[q - gw] + now_[q + gw]) / 4 - now_[q]) * .22) * fade; }
      [now_, next_] = [next_, now_]; for (let i = 0; i < now_.length; i++) { bytes[i * 4] = Math.max(0, Math.min(1, now_[i])) * 255; bytes[i * 4 + 3] = 255; } if (airTex) gl.deleteTexture(airTex); airTex = tex(4, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes); gl.uniform2f(u.cell, 1.5 / gw, 1.5 / gh); };
    let wt = null, fine = 1, slow = 0, raf = 0, ready = 0, seen = true, last = 0, pulse = -1e9; const lv = { a: level, b: level, t: 0, T: 1 }, nt = { a: +(time === 'night'), b: +(time === 'night'), t: 0, T: 1 };
    const at = (o, now) => { const k = Math.max(0, Math.min(1, (now - o.t) / o.T)); return o.a + (o.b - o.a) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); };
    const write = () => { const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = cv.width, H = c.height = cv.height, k = W / host.clientWidth, slim = host.clientWidth < 620, fs = (slim ? 27 : 38) * k; x.font = `500 ${fs}px Petrona, Georgia, serif`; x.textAlign = 'center'; let L = [words]; const room = W * (slim ? .84 : .40); if (x.measureText(words).width > room) { const p = words.split(' '); let best = 1, d = 1e9; for (let i = 1; i < p.length; i++) { const e = Math.abs(x.measureText(p.slice(0, i).join(' ')).width - x.measureText(p.slice(i).join(' ')).width); if (e < d) { d = e; best = i; } } L = [p.slice(0, best).join(' '), p.slice(best).join(' ')]; } x.filter = `blur(${.5 * k}px)`; L.forEach((l, i) => x.fillText(l, W * (slim ? .5 : .775), H * (slim ? .125 : .15) + i * fs * 1.14)); if (wt) gl.deleteTexture(wt); wt = tex(2, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
    const draw = now => {
      const w = host.clientWidth, hh = host.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5) * fine; if (!w) return; if (!wt || cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); gl.viewport(0, 0, cv.width, cv.height); write(); drawWay(cv.width / (Math.min(1, w / hh / 1.594) * .985)); }
      const p = at(lv, now), N = at(nt, now), full = Math.max(0, Math.min(1, (p - .9) / .1)), moon = Math.max(0, Math.min(1, (p - .67) / .33)), A = 1.594, a = w / hh, slim = a < 1.3, W = Math.min(1, a / A) * .985, H = W * A / a, br = calm() ? 0 : Math.sin(now / 9000) * .004;
      stir(now); const q = where(Math.max(.02, p)), age = (now - pulse) / 1000; gl.uniform2f(u.res, cv.width, cv.height); gl.uniform1f(u.t, calm() ? 40 : now / 1000 % 5000 + 40); gl.uniform1f(u.night, N); gl.uniform1f(u.moon, moon); gl.uniform1f(u.lv, p); gl.uniform1f(u.full, full); gl.uniform1f(u.say, full * (1 - N)); gl.uniform1f(u.puff, age < 3.4 ? Math.sin(Math.min(1, age / 3.4) * Math.PI) : 0);
      gl.uniform4f(u.box, q[0], q[1], slim ? .8 : .8, slim ? .15 : .21); gl.uniform4f(u.win, (1 - W) * .5 + br, (1 - H) * ((.66 - .26 * p) * (1 - N) + (.46 - .32 * moon) * N) - lift * (slim && w < 620 ? .72 : 1), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = now => { raf = 0; if (ready < 2 || !cv.isConnected) return; const drew = now - last > 30; if (drew) { const gap = now - last; if (last && gap < 400 && !calm()) { slow = gap > 52 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && fine > .5) { fine *= .75; slow = 0; } } last = now; draw(now); } /* a phone that can’t keep up gets a lighter picture */ if (seen && !calm() && !document.hidden) raf = requestAnimationFrame(loop); else if (!drew) wake(); }, wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const label = () => cv.setAttribute('aria-label', lv.b < .999 ? `Kanchenjunga ${nt.b ? 'under the stars' : 'at sunrise'}, with mist below the summit` : nt.b ? 'A full moon over Kanchenjunga, its snow lit silver' : `Kanchenjunga in full morning gold, with these words in the sky: ${words}`);
    const spot = e => { const r = host.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }; let px = 0, py = 0;
    cv.addEventListener('pointerdown', e => { if (calm()) return; [px, py] = spot(e); brush(px, py, .42, 9); wake(); });
    cv.addEventListener('pointermove', e => { if (calm()) return; const [x, y] = spot(e), dx = x - px, dy = y - py; if (Math.hypot(dx, dy) < .012) return; size(); vx = Math.max(-14, Math.min(14, dx * gw * 5)); vy = Math.max(-7, Math.min(7, dy * gh * 4)); px = x; py = y; const hard = e.buttons || e.pointerType === 'touch'; brush(x, y, hard ? .30 : .12, hard ? 8.5 : 7); wake(); });
    label(); const load = (i, src) => { const im = new Image(); im.onload = async () => { if (!i) try { await document.fonts.load('500 38px Petrona'); } catch {} tex(i, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ready++; wake(); }; im.src = src; }; load(0, '/peak/peak.webp'); load(1, '/peak/light.webp');
    new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(host); new ResizeObserver(wake).observe(host); document.addEventListener('visibilitychange', wake);
    return {
      set(v, animate = true) { const now = performance.now(), from = at(lv, now), go = animate && !calm(); Object.assign(lv, { a: go ? from : v, b: v, t: now, T: go ? 1800 + 3000 * Math.abs(v - from) : 1 }); if (go && v > from + .01) pulse = now + 300; label(); last = 0; wake(); },
      time(v, animate = true) { const now = performance.now(), go = animate && !calm(); Object.assign(nt, { a: go ? at(nt, now) : +(v === 'night'), b: +(v === 'night'), t: now, T: go ? 1500 : 1 }); label(); last = 0; wake(); }, words,
      // one breath of wind through the mist, above whatever was touched on the page
      drop(x) { if (calm()) return; const r = host.getBoundingClientRect(), X = Math.max(.08, Math.min(.92, (x - r.left) / r.width)); brush(X, .84, .5, 9); vy = -5; last = 0; wake(); }
    };
  }
  return { make, WORDS };
})();
