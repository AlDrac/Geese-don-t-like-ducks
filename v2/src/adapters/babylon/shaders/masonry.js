export function addMasonry(a,r){const t=a.getScene();class n extends BABYLON.MaterialPluginBase{constructor(){super(a,"Masonry",206,{MASONRY:!1}),this._enable(!0)}getClassName(){return"Masonry"}prepareDefines(e){e.MASONRY=!0}getUniforms(){return{ubo:[{name:"hearth",size:4,type:"vec4"}],fragment:`#ifdef MASONRY
uniform vec4 hearth;
#endif`}}bindForSubMesh(e){const o=t.fogColor;e.updateFloat4("hearth",r.time(),r.hearth||0,Math.max(o.r,o.g,o.b),0)}getCustomCode(e){return e!=="fragment"?null:{CUSTOM_FRAGMENT_DEFINITIONS:`
      #ifdef MASONRY
      float mHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float mNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mHash(i), mHash(i + vec2(1., 0.)), f.x), mix(mHash(i + vec2(0., 1.)), mHash(i + vec2(1., 1.)), f.x), f.y); }
      float flame(vec3 p, vec3 n, vec3 q, float s) { vec3 d = q - p; float l = dot(d, d), t = hearth.x; return (.8 + .2 * sin(t * 11. + s * 4.) * sin(t * 7.3 + s * 2.)) * (.35 + .65 * max(dot(n, d / sqrt(l)), 0.)) / (1. + l * .13); }
      #endif`,CUSTOM_FRAGMENT_BEFORE_FOG:`
      #ifdef MASONRY
      { vec3 p = vPositionW, n = normalize(normalW), a = abs(n), b = baseColor.rgb; float far = length(p - vEyePosition.xyz), grey = 1. - smoothstep(.1, .2, max(b.r, max(b.g, b.b)) - min(b.r, min(b.g, b.b))), near = 1. - smoothstep(35., 95., far);
        vec2 u = a.y > .6 ? p.xz * vec2(.75, 1.) : a.x > a.z ? p.zy : p.xy; u *= vec2(1.05, 1.9); u.x += floor(u.y) * .5; vec2 id = floor(u), f = fract(u), e = min(f, 1. - f); float seam = smoothstep(.0, .05, min(e.x, e.y * .6)), tint = mHash(id), grain = mNoise(u * 4.);
        float k = mix(1., (.55 + .45 * seam) * (.8 + .32 * tint) * (.86 + .28 * grain), grey * near); color.rgb *= k;
        float hall = step(222.2, p.z) * step(abs(p.x), 13.8) * step(p.y, 25.95), snow = smoothstep(.75, .95, n.y) * grey * smoothstep(hall > .5 ? .62 : .22, hall > .5 ? .8 : .5, mNoise(p.xz * .8 + p.y)); color.rgb = mix(color.rgb, vec3(.93, .96, 1.) * clamp(color.rgb / max(b * k, vec3(.05)), 0., 1.15), snow * .9);
        if (hearth.y > .01 && far < 70.) { float w = 0.; FIRES color.rgb += mix(b * k, vec3(.9), snow * .8) * vec3(1., .5, .17) * w * 1.6 * hearth.y; } }
      #endif`.replace("FIRES",r.glows.fire.map((o,s)=>`w += flame(p, n, vec3(${o.map(f=>f.toFixed(1)).join()}), ${s}.);`).join(" "))}}}return new n}
