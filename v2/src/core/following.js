export const PATIENCE=1200;export function createDifferences(n){const e=new Float64Array(n);return{isDue(r,t,s,c){if(!t)e[r]=0;else if(!s&&(e[r]||=c)>c-1200)return!1;return e[r]=0,t}}}
