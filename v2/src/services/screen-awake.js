export const createScreenAwake=({session:e,isInRoom:r,player:a})=>({isNeeded:()=>r()||e.isOn()&&!e.isOver()&&!e.isPaused(a)});
