export function addLiveSnow(t,r){const o=t.getScene();class a extends BABYLON.MaterialPluginBase{constructor(){super(t,"LiveSnow",202,{LIVESNOW:!1}),this._enable(!0)}getClassName(){return"LiveSnow"}prepareDefines(e){e.LIVESNOW=!!r.tracks.map}getSamplers(e){e.push("trail")}getUniforms(){return{ubo:[{name:"paw",size:4,type:"vec4"}],fragment:`#ifdef LIVESNOW
uniform vec4 paw;
#endif`}}bindForSubMesh(e){r.tracks.map&&(e.updateFloat4("paw",r.tracks.x,r.tracks.z,r.strength.mist/100*Math.max(o.fogColor.r,.25),0),e.setTexture("trail",r.tracks.map))}getCustomCode(e){return e!=="fragment"?null:{CUSTOM_FRAGMENT_DEFINITIONS:`
      #ifdef LIVESNOW
      uniform sampler2D trail; float press = 0.;
      float sHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      #endif`,CUSTOM_FRAGMENT_BEFORE_LIGHTS:`
      #ifdef LIVESNOW
      { vec2 p = vPositionW.xz, u = p * 24. / 1024.; float e = .9 / 1024., near = 1. - smoothstep(16., 19., length(p - paw.xy)), h = texture2D(trail, u).r; vec2 g = vec2(texture2D(trail, u + vec2(e, 0.)).r - texture2D(trail, u - vec2(e, 0.)).r, texture2D(trail, u + vec2(0., e)).r - texture2D(trail, u - vec2(0., e)).r);
        press = h * near; normalW = normalize(normalW + vec3(g.x, 0., g.y) * 1.5 * near); }
      #endif`,CUSTOM_FRAGMENT_BEFORE_FOG:`
      #ifdef LIVESNOW
      color.rgb *= mix(vec3(1.), vec3(.56, .66, .84), press * .8);
      { vec2 p = vPositionW.xz * 16., id = floor(p), f = fract(p) - .5; float far = length(vPositionW - vEyePosition.xyz), a = sHash(id), tw = fract(a * 37. + dot(viewDirectionW, vec3(5.3, 3.1, 4.7))), white = smoothstep(.55, .8, min(baseColor.r, min(baseColor.g, baseColor.b)));
        color.rgb += vec3(1., .98, .92) * step(.93, a) * smoothstep(.8, 1., tw) * smoothstep(.34, .0, length(f)) * (1. - smoothstep(6., 17., far)) * paw.z * white * (1. - press); }
      #endif`}}}return new a}
