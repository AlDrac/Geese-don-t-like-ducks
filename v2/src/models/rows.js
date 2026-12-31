export const row=(o,r)=>Array.from({length:o},(t,a)=>r(a)),each=(o,r)=>o.flatMap(t=>r(t)),pair=o=>each([-1,1],o);
