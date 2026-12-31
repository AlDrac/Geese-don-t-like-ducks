export const color=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255],mix=(s,c,e)=>[s[0]+(c[0]-s[0])*e,s[1]+(c[1]-s[1])*e,s[2]+(c[2]-s[2])*e];
