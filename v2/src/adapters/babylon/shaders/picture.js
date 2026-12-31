export const MIST=`uniform highp sampler2D depths;uniform sampler2D clumps;uniform vec4 eye;uniform vec4 fwd;uniform vec4 side;uniform vec4 up;uniform vec4 lens;uniform vec4 tone;uniform vec4 lamp;uniform vec4 beam;uniform vec4 bank;uniform vec4 south;
    float thick(vec3 p) { float t = eye.w, zone = smoothstep(bank.x, bank.y, p.z) * smoothstep(bank.z, bank.w, abs(p.x)) * smoothstep(south.x, south.y, p.z);
      float n = texture2D(clumps, p.xz * .019 + vec2(t * .0052, t * .0034)).r * .6 + texture2D(clumps, p.xz * .061 + vec2(-t * .012, t * .008) + vec2(p.y * .05, -p.y * .03)).r * .4;
      return zone * (exp(-max(p.y + .25, 0.) * .62) * smoothstep(.36, .66, n) + .05); }
    void main(void) { vec2 q = vUV * 2. - 1.; vec3 dir = fwd.xyz + side.xyz * q.x + up.xyz * q.y; float len = length(dir), far = min(1. / ((lens.x - texture2D(depths, vUV).r * 2. + 1.) * lens.y), 40.), shake = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), T = 1.;
      for (int i = 0; i < 10; i++) { float s = (float(i) + shake) / 10., t = far * s * s; T *= exp(-thick(eye.xyz + dir * t) * tone.w * len * far * s * .2); }
      float sun = pow(max(dot(dir / len, lamp.xyz), 0.), 5.); gl_FragColor = vec4(clamp(tone.rgb * (1. + .18 * (1. - T)) + beam.rgb * sun * .4, 0., 1.), 1. - T); }`,MIX=`uniform sampler2D frame;uniform sampler2D mist;uniform sampler2D clumps;uniform vec4 gale;uniform vec4 drift;uniform vec4 drop;uniform vec4 fwd;uniform vec4 side;uniform vec4 up;uniform vec4 tone;uniform vec4 cave;uniform sampler2D soft;uniform sampler2D wideSoft;uniform highp sampler2D depths;uniform vec4 px;uniform vec4 power;uniform vec4 lens;
    float fHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float layer(vec2 a, float n, float go, float fall, float size, float s, float thin) { vec2 g = vec2(a.x * n + go, a.y * n / 6.2832 + fall), id = vec2(mod(floor(g.x), n), mod(floor(g.y), 512.)), f = fract(g) - .5; float h = fHash(id + thin), k = fHash(id * 1.7 + 3.1); vec2 o = vec2((h - .5) * (.62 - .3 * s), (k - .5) * .62), q = f - o; q.y += q.x * .16 * s; vec2 d = q * vec2(1. / (1. + 3.2 * s), 1. + .9 * s); return smoothstep(size, size * .1, length(d)) * step(fract(h * 7.3 + k), .12 + .6 * s); }
    #if defined(LINE) || defined(SNOW) || defined(CAVE)
    float near1(vec2 uv) { float z = texture2D(depths, uv).r * 2. - 1.; return (lens.x - z) * lens.y; }
    #endif
    void main(void) { vec3 c = texture2D(frame, vUV).rgb;
    #ifdef LINE
      vec2 d = px.xy * px.z; float m = near1(vUV), a = near1(vUV + vec2(d.x, 0.)), b = near1(vUV - vec2(d.x, 0.)), e = near1(vUV + vec2(0., d.y)), f = near1(vUV - vec2(0., d.y)), bend = max(abs(a + b - 2. * m), abs(e + f - 2. * m)) / m, far = 1. / m;
      float ink = smoothstep(.018, .07, bend) * (1. - smoothstep(mix(22., 6., lens.z), mix(60., 20., lens.z), far)); vec3 s = (texture2D(frame, vUV + px.xy).rgb + texture2D(frame, vUV - px.xy).rgb + texture2D(frame, vUV + vec2(px.x, -px.y)).rgb + texture2D(frame, vUV + vec2(-px.x, px.y)).rgb) * .25;
      c = mix(mix(c, s, clamp(bend * 4., 0., .6)), vec3(.07, .04, .06), ink * power.z);
    #endif
    #ifdef MIST
      { vec2 o = px.xy * 2.6; vec4 m = (texture2D(mist, vUV + o) + texture2D(mist, vUV - o) + texture2D(mist, vUV + vec2(o.x, -o.y)) + texture2D(mist, vUV + vec2(-o.x, o.y))) * .25; float ember = smoothstep(.1, .35, c.r - max(c.g, c.b)) * power.w; c = mix(c, m.rgb, m.a * (1. - ember * .8)); }   // burning eyes are seen through the mist
    #endif
    #ifdef SNOW
      { vec2 q = vUV * 2. - 1.; vec3 r = fwd.xyz + side.xyz * q.x + up.xyz * q.y; float far = 1. / near1(vUV), s = gale.x; vec2 a = vec2(atan(r.x, r.z) / 6.2831853 + .5, r.y / max(length(r.xz), .25));
        float veil = texture2D(clumps, vec2(a.x * 5. + gale.z, a.y * 1.1)).r * .6 + texture2D(clumps, vec2(a.x * 11. + gale.z * 2.2, a.y * 2.4 + .3)).r * .4; c = mix(c, tone.rgb, s * smoothstep(.36, .74, veil) * smoothstep(1.5, 11., far) * .62);
        float f = layer(a, 26., drift.x, drop.x, .065, s, 1.) * (1. - .45 * s) * step(1.2, far) + layer(a, 44., drift.y, drop.y, .075, s, 2.) * step(3., far) + layer(a, 74., drift.z, drop.z, .09, s, 3.) * step(5., far) + layer(a, 120., drift.w, drop.w, .11, s, 4.) * step(8., far) * .8; c = mix(c, tone.rgb * 1.12 + .05 + power.w * vec3(.26, .3, .34), clamp(f, 0., 1.) * .85 * gale.w);
        float ice = texture2D(clumps, vUV * vec2(2.6, 1.4)).r * .6 + texture2D(clumps, vUV * vec2(9., 5.)).r * .4, rim = smoothstep(.98, 1.42, length(q * vec2(.86, .92)) + (ice - .5) * .55) * gale.y; c = mix(c, tone.rgb * 1.05 + .06, rim * .62); }
    #endif
    #ifdef CAVE
      { vec2 q = vUV * 2. - 1.; float far = min(1. / near1(vUV), 16.), cone = smoothstep(.95, .05, length(q * vec2(cave.y, 1.))); vec3 r = fwd.xyz + side.xyz * q.x + up.xyz * q.y; vec2 a = vec2(atan(r.x, r.z) / 6.2831853 + .5, r.y / max(length(r.xz), .25));
        float n = texture2D(clumps, a * vec2(4., .7) + vec2(0., cave.z * .006)).r; c += vec3(1., .9, .72) * cone * cone * (1. - exp(-far * .055)) * (.35 + .9 * n) * .2 * cave.x * cave.w;
        float f = layer(a, 40., 0., cave.z * .11, .035, 0., 5.) * step(1.4, far) + layer(a, 76., 0., -cave.z * .07, .05, 0., 6.) * step(2.6, far) + layer(a, 130., 0., cave.z * .09, .07, 0., 7.) * step(4., far); c += vec3(1., .9, .7) * clamp(f, 0., 1.) * (cone * .55 + .03) * cave.x * cave.w; }
    #endif
    #ifdef GLOW
      vec3 g = (texture2D(soft, vUV).rgb * .75 + texture2D(wideSoft, vUV).rgb * 1.1) * power.y; c = 1. - (1. - clamp(c, 0., 1.)) * (1. - clamp(g, 0., 1.));
    #endif
    #ifdef GRADE
      float l = dot(c, vec3(.3, .59, .11)), night = power.w; vec3 q = mix(vec3(l), c, 1.2); q = clamp(q, 0., 1.); q = mix(q, q * q * (3. - 2. * q), .4); q *= mix(vec3(.88, .97, 1.14), vec3(1.03, 1., .97), smoothstep(.12, .75, l)); q = mix(q, l * vec3(.7, .92, 1.2), night * .3);
      vec2 u = vUV - .5; q *= 1. - smoothstep(.32, .86, length(u * vec2(1.05, .95))) * (.6 + .3 * night); c = mix(c, q, power.x);
    #endif
      c += (fract(sin(dot(vUV, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`,BRIGHT="uniform sampler2D src;uniform vec4 px;void main(void){vec3 a=texture2D(src,vUV+px.xy).rgb,b=texture2D(src,vUV-px.xy).rgb,c=texture2D(src,vUV+vec2(px.x,-px.y)).rgb,d=texture2D(src,vUV+vec2(-px.x,px.y)).rgb,q=max(max(a,b),max(c,d))*.5+(a+b+c+d)*.125;float hi=max(q.r,max(q.g,q.b)),lo=min(q.r,min(q.g,q.b)),l=max(dot(q,vec3(.3,.59,.11))*1.05,(hi-lo)*px.w);gl_FragColor=vec4(q*smoothstep(px.z,px.z+.16,l),1.);}",BLUR="uniform sampler2D src;uniform vec4 px;void main(void){vec2 d=px.xy;gl_FragColor=vec4(texture2D(src,vUV).rgb*.227+(texture2D(src,vUV+d*1.385).rgb+texture2D(src,vUV-d*1.385).rgb)*.316+(texture2D(src,vUV+d*3.231).rgb+texture2D(src,vUV-d*3.231).rgb)*.0703,1.);}";
