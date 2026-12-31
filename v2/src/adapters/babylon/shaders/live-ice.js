export function addLiveIce(o,r){const t=o.getScene();class f extends BABYLON.MaterialPluginBase{constructor(){super(o,"LiveIce",203,{LIVEICE:!1}),this._enable(!0)}getClassName(){return"LiveIce"}prepareDefines(e){e.LIVEICE=r.strength.water>0}getUniforms(){return{ubo:[{name:"frost",size:4,type:"vec4"}],fragment:`#ifdef LIVEICE
uniform vec4 frost;
#endif`}}bindForSubMesh(e){const i=t.fogColor;r.strength.water&&e.updateFloat4("frost",i.r,i.g,i.b,r.strength.water/100)}getCustomCode(e){return e!=="fragment"?null:{CUSTOM_FRAGMENT_DEFINITIONS:`
      #ifdef LIVEICE
      vec2 iHash(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float iNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(iHash(i).x, iHash(i + vec2(1., 0.)).x, f.x), mix(iHash(i + vec2(0., 1.)).x, iHash(i + vec2(1., 1.)).x, f.x), f.y); }
      float crack(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + iHash(i + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      #endif`,CUSTOM_FRAGMENT_BEFORE_FOG:`
      #ifdef LIVEICE
      { vec2 p = vPositionW.xz; float k = frost.w, lum = max(frost.r, max(frost.g, frost.b)), slope = 1. - max(viewDirectionW.y, 0.), mirror = slope * slope * slope; vec2 under = p - viewDirectionW.xz / max(viewDirectionW.y, .2) * .35, w = vec2(iNoise(p * .9), iNoise(p * .9 + 9.)) * .9;
        float deep = iNoise(under * .35) * .6 + iNoise(under * 1.1) * .4, c1 = 1. - smoothstep(.0, .035, crack(p * .28 + w * .3)), c2 = 1. - smoothstep(.0, .06, crack(under * .62 + 4. + w * .3)), drift = smoothstep(.56, .74, iNoise(p * .23 + 3.) * .7 + iNoise(p * vec2(1.6, .7)) * .3), bub = smoothstep(.2, .05, length(fract(under * 2.6) - .5 + (iHash(floor(under * 2.6)) - .5) * .6)) * step(.8, iHash(floor(under * 2.6) + 3.).x);
        vec3 q = color.rgb * mix(.55, 1.25, deep); q += vec3(.75, .9, 1.) * lum * (c1 * .5 + c2 * .2 + bub * .22); q = mix(q, frost.rgb * 1.02, mirror * .62); q = mix(q, vec3(.93, .96, 1.) * mix(.3, .98, lum), drift * .9); color.rgb = mix(color.rgb, q, k); }
      #endif`}}}return new f}
