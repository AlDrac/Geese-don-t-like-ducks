export function addDistant(n){const t=n.getScene();class o extends BABYLON.MaterialPluginBase{constructor(){super(n,"Distant",204,{DISTANT:!1}),this._enable(!0)}getClassName(){return"Distant"}prepareDefines(e){e.DISTANT=!0}getUniforms(){return{ubo:[{name:"shroud",size:4,type:"vec4"},{name:"reachOf",size:4,type:"vec4"}],fragment:`#ifdef DISTANT
uniform vec4 shroud;
uniform vec4 reachOf;
#endif`}}bindForSubMesh(e){const r=t.fogColor;e.updateFloat4("shroud",r.r,r.g,r.b,Math.max(0,Math.min(1,(145-t.fogEnd)/50))),e.updateFloat4("reachOf",t.fogStart,t.fogEnd,0,0)}getCustomCode(e){return e!=="fragment"?null:{CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:`
      #ifdef DISTANT
      float gap = length(vPositionW - vEyePosition.xyz); color.rgb = mix(color.rgb, shroud.rgb, mix(.62 * smoothstep(15., 230., gap), clamp((gap - reachOf.x) / (reachOf.y - reachOf.x), 0., 1.), shroud.a));
      #endif`}}}return new o}
