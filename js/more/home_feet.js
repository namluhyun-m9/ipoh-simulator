// You leave your shoes at the door as well: bare feet in every home, shoes on again outside.
import {barefoot,bareRoom} from '../barefoot.js';
let A,on=null,n=0;const back=()=>{n++;on?.();on=null};
export default{name:'home_feet',init(a){A=a},
  entered(r){back();if(!r?.set||!bareRoom(r.set)||!A.P)return;const k=n;barefoot(A.P).then(f=>{if(k==n)on=f;else f()})},
  left:back};
