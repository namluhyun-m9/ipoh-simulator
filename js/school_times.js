// When the schools of Ipoh are open. Perak has Saturday and Sunday off. The days off of early 2027 follow the calendar printed for group B (ecentral.my/cuti-sekolah-2027);
// after the story (day 99) only the feasts of js/calendar.js are free. The hours of the bells are a guess: usual ones for a morning school.
import {cal} from './calendar.js';
const OFF=[[1,22],[2,5],[2,8],[2,9],[2,10],[2,11],[2,12],[2,24]];
export function schoolDay(day){const c=cal(day);if(c.w>4)return false;if(day>98)return!c.feast;return!OFF.some(q=>q[0]==c.m&&q[1]==c.d)&&!(c.m==3&&c.d>=6&&c.d<=14)}
const friday=day=>cal(day).w==4,END=day=>friday(day)?740:790;
// minutes of the day and how often it rings: start, recess, back, home, end of the practice
export const own={near:false}; // one of the four old schools is near: js/more/schools.js rings, js/more/sounds_far.js does not
export const bells=day=>schoolDay(day)?[[450,2],[600,1],[620,1],[END(day),2],[1080,1]]:[];
// what goes on at the gate and in the yard
export function phase(day,min){if(!schoolDay(day))return cal(day).w==5&&min>=480&&min<630?'sport':'';const e=END(day);return min>=405&&min<452?'in':min>=600&&min<620?'recess':min>=e&&min<e+40?'out':min>=960&&min<1080&&!friday(day)?'sport':min>=452&&min<e?'class':''}
