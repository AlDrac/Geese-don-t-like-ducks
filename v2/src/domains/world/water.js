export function createWater(e,c){const r=(t,a)=>e.naturalHeight(t,a)<e.waterLevel||c.isInside(t,a,1,!0);return{isWater:r,surfaceHeight:(t,a,s)=>s>=e.waterLevel||!r(t,a)?s:e.waterLevel}}
