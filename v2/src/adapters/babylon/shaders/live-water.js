export function addLiveWater(t,r,n=!1){const a=t.getScene();class m extends BABYLON.MaterialPluginBase{constructor(){super(t,"LiveWater",201,{LIVEWATER:!1}),this._enable(!0)}getClassName(){return"LiveWater"}prepareDefines(e){e.LIVEWATER=r.strength.water>0&&!!r.seabed}getSamplers(e){e.push("seabed")}getUniforms(){return{ubo:[{name:"tide",size:4,type:"vec4"},{name:"horizon",size:4,type:"vec4"}],fragment:`#ifdef LIVEWATER
uniform vec4 tide;
uniform vec4 horizon;
#endif`}}bindForSubMesh(e){if(!r.strength.water||!r.seabed)return;const o=a.fogColor;e.updateFloat4("tide",r.time(),r.strength.water/100,Math.max(o.r,o.g,o.b),n?1:0),e.updateFloat4("horizon",o.r,o.g,o.b,1),e.setTexture("seabed",r.seabed.map)}getCustomCode(e){const[o,p,i,c]=r.seabed?.area||[0,1,0,1],s=(l,f)=>`vec2(${l.toFixed(1)}, ${f.toFixed(1)})`;return e!=="fragment"?null:{CUSTOM_FRAGMENT_DEFINITIONS:`
      #ifdef LIVEWATER
      uniform sampler2D seabed;
      float wHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float wNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wHash(i), wHash(i + vec2(1., 0.)), f.x), mix(wHash(i + vec2(0., 1.)), wHash(i + vec2(1., 1.)), f.x), f.y); }
      #endif`,CUSTOM_FRAGMENT_BEFORE_FOG:`
      #ifdef LIVEWATER
      { vec2 p = vPositionW.xz; float t = tide.x, k = tide.y, deep = texture2D(seabed, (p - ${s(o,i)}) / ${s(p-o,c-i)}).r * 2.5, murk = tide.w * smoothstep(-50., -64., p.y), n = wNoise(p * 2.3 + vec2(t * .35, -t * .25)), n2 = wNoise(p * 6.1 - vec2(t * .5, t * .3));
        float swell = sin(p.x * .9 + t * 1.1 + 1.3 * sin(p.y * .7 + t * .6)) + sin(p.y * 1.2 - t * .9 + 1.5 * sin(p.x * .6 - t * .5)), slope = 1. - max(dot(viewDirectionW, vec3(0., 1., 0.)), 0.), mirror = slope * slope * slope;
        color.rgb = mix(color.rgb, mix(vec3(.16, .55, .56), vec3(.25, .27, .14), murk) * tide.z, (1. - smoothstep(.1, 1.2, deep)) * .5 * k);
        color.rgb *= 1. + swell * .07 * k * (1. - murk * .6);
        color.rgb = mix(color.rgb, horizon.rgb, mirror * .5 * k);
        color.rgb += horizon.rgb * smoothstep(.74, .95, n * .6 + n2 * .5) * (.25 + mirror) * .55 * k;
        float wash = deep + .07 * sin(t * .9 + (p.x - p.y) * .3) + (n - .5) * .16, rim = 1. - smoothstep(.05, .2, wash), line = smoothstep(.13, .0, abs(wash - .42 - .1 * sin(t * .55))) * smoothstep(.35, .6, n2) * .8, foam = clamp(max(rim, line), 0., 1.) * k * (1. - murk * .93), weed = murk * k * smoothstep(.53, .62, wNoise(p * .55 + 7.) * .7 + wNoise(p * 2.7 + vec2(t * .02, 0.)) * .3) * (.75 + .25 * n2);
        color.rgb = mix(color.rgb, vec3(.33, .43, .13) * mix(.16, 1.15, tide.z) * (.8 + .4 * n2), weed * .8); color.rgb = mix(color.rgb, vec3(.95, .98, 1.) * mix(.35, 1., tide.z), foam * .85); color.a = mix(color.a, max(max(foam, weed) * .9, color.a * smoothstep(-.1, mix(.8, .42, murk), deep)), k); }
      #endif`}}}return new m}
