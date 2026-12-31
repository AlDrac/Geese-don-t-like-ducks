export const message=(t,...o)=>({id:t,values:o}),formatClock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;
