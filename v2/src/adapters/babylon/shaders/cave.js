export function addCave(l,i){const p=l.getScene();class f extends BABYLON.MaterialPluginBase{constructor(){super(l,"Cave",205,{CAVEWALL:!1}),this._enable(!0)}getClassName(){return"Cave"}prepareDefines(t){t.CAVEWALL=!0}getUniforms(){return{ubo:[{name:"torch",size:4,type:"vec4"},{name:"aim",size:4,type:"vec4"},{name:"outer",size:4,type:"vec4"}],fragment:`#ifdef CAVEWALL
uniform vec4 torch;
uniform vec4 aim;
uniform vec4 outer;
#endif`}}bindForSubMesh(t){const o=p.activeCamera,n=o.globalPosition,c=o.getDirection(BABYLON.Vector3.Forward()),r=i.cave.day||p.fogColor;t.updateFloat4("torch",n.x,n.y,n.z,i.time()),t.updateFloat4("aim",c.x,c.y,c.z,i.cave.depth),t.updateFloat4("outer",r.r,r.g,r.b,0)}getCustomCode(t){const o=e=>`vec3(${e.map(a=>a.toFixed(2)).join()})`,{lamp:n,crystal:c,entrance:r}=i.glows,s=e=>e.join(" + ")||"0.";return t!=="fragment"?null:{CUSTOM_FRAGMENT_DEFINITIONS:`
      #ifdef CAVEWALL
      float cHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float cNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(cHash(i), cHash(i + vec2(1., 0.)), f.x), mix(cHash(i + vec2(0., 1.)), cHash(i + vec2(1., 1.)), f.x), f.y); }
      float lantern(vec3 p, vec3 q, float s) { vec3 d = p - q; return (.86 + .14 * sin(torch.w * 9. + s * 5.) * sin(torch.w * 5.3 + s)) / (1. + dot(d, d) * .32); }
      float gem(vec3 p, vec3 q) { vec3 d = p - q; return 1. / (1. + dot(d, d) * .16); }
      #endif`,CUSTOM_FRAGMENT_BEFORE_FOG:`
      #ifdef CAVEWALL
      { vec3 p = vPositionW, l = torch.xyz - p, n = normalize(normalW); float d = length(l); l /= d; n *= sign(dot(n, l) + .0001);
        vec2 s = abs(n.y) > .6 ? p.xz : vec2(p.x + p.z, p.y * 1.4); float a = cNoise(s * 1.7), b = cNoise(s * 5.3 + 3.); n = normalize(n + vec3(a - .5, b - .5, cNoise(s * 2.3 + 9.) - .5) * .55); vec3 base = color.rgb * (.62 + .5 * a + .28 * b);
        float facing = dot(-l, aim.xyz), spot = smoothstep(.74, .97, facing) + .16 * smoothstep(.1, .75, facing), wet = pow(max(dot(n, l), 0.), 24.) * step(.55, a);
        vec3 light = vec3(.03, .035, .055) + vec3(1., .93, .78) * (2.7 * spot * (.25 + .75 * max(dot(n, l), 0.)) + .5 * wet * spot) / (1. + d * d * .011) * aim.w;
        light += vec3(1., .56, .2) * 1.25 * (${s(n.map((e,a)=>`lantern(p, ${o(e)}, ${a}.)`))});
        light += vec3(.22, .62, 1.) * 1. * (${s(c.filter((e,a)=>a%2===0).map(e=>`gem(p, ${o(e)})`))}) + vec3(.7, .3, 1.) * .9 * (${s(c.filter((e,a)=>a%2).map(e=>`gem(p, ${o(e)})`))});
        light += outer.rgb * 1.15 * (${s(r.map(e=>`exp(-length(p - ${o(e)}) * .27)`))});
        light = light / (1. + light * .28); color.rgb = base * light; }
      #endif`}}}return new f}
