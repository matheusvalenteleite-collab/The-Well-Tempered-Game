const C=(await import('/src/touch/chip.ts')).Chip;const o=C.prototype.makeRoom;
window.__roomDbg={cut:0};
C.prototype.makeRoom=function(t){const s=this.startedCap;this.startedCap=false;const b=this.stolenSounding;try{return o.call(this,t)}finally{this.startedCap=s;window.__roomDbg.cut+=this.stolenSounding-b}};
