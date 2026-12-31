const p=12,e=/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;export const cleanNick=c=>typeof c=="string"?[...c.slice(0,200).replace(e,"").replace(/\s+/g," ").trim()].slice(0,12).join("").trim():"";
