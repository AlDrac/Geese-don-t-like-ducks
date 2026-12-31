export function onLeaving(e){addEventListener("pagehide",e),document.addEventListener("visibilitychange",()=>document.hidden&&e())}
