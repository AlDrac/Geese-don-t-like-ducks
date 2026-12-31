export function addBreeze(n,o,r=!1){const s=n.getScene();class i extends BABYLON.MaterialPluginBase{constructor(){super(n,"Breeze",200,{BREEZE:!1,FIELD:!1}),this._enable(!0)}getClassName(){return"Breeze"}prepareDefines(e){e.BREEZE=o.strength.wind>0||r,e.FIELD=r}getUniforms(){return{ubo:[{name:"breeze",size:4,type:"vec4"}],vertex:`#ifdef BREEZE
uniform vec4 breeze;
#endif`}}bindForSubMesh(e){(o.strength.wind||r)&&e.updateFloat4("breeze",o.time(),o.strength.wind/100,s.activeCamera?.globalPosition.x||0,s.activeCamera?.globalPosition.z||0)}getCustomCode(e){return e!=="vertex"?null:{CUSTOM_VERTEX_UPDATE_WORLDPOS:`
      #if defined(BREEZE) && defined(VERTEXCOLOR)
      { float leaf = step(color.r * 1.08, color.g) * step(color.b * 1.05, color.g);
      #ifdef FIELD
        leaf = 2.4; vec2 aside = worldPos.xz - breeze.zw; float near = length(aside); worldPos.xz += aside / max(near, .05) * smoothstep(1.5, .2, near) * .55 * min(1., position.y);
      #endif
        float high = max(position.y, 0.), a = breeze.x * 1.5 + worldPos.x * .33 + worldPos.z * .26;
        float power = leaf * breeze.y * (high * .05 + .015) * (.65 + .35 * sin(breeze.x * .4 + worldPos.x * .06));
        worldPos.x += (sin(a) + .4 * sin(a * 2.3 + 1.)) * power; worldPos.z += cos(a * .8) * .6 * power; worldPos.y += sin(breeze.x * 5. + position.x * 7. + position.z * 9.) * .018 * leaf * breeze.y * step(.4, high); }
      #endif`}}}return new i}
