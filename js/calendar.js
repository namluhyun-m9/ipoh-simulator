// One calendar for story, weather, phone and festivals. Day 1 is Monday 4 January 2027. The story is 92 real days, up to Cheng Beng, Monday 5 April (js/road.js).
// Whoever goes on living after that week meets the rest of the year faster: from day 99 every seven days of play are one week of a later month. Weekdays always run on.
export const LAST=92;
const WEEKS=['2027-04-26','2027-05-17','2027-06-14','2027-07-12','2027-08-30','2027-09-13','2027-10-25','2027-11-15','2027-12-20','2028-01-24','2028-02-21'];
const FEASTS={ponggal:'2027-01-15',thaipusam:'2027-01-22',cny:'2027-02-06',raya:'2027-03-10',chengbeng:'2027-04-05',vesak:'2027-05-20',merdeka:'2027-08-31',midautumn:'2027-09-15',deepavali:'2027-10-28',christmas:'2027-12-25'},DAY=864e5;
// the first months after that Christmas are those of 2028: their New Year and Raya have dates of their own (without them the second Raya never came, and a story that waits for its eve hung for ever)
const NEXT={...FEASTS,thaipusam:'2028-02-09',cny:'2028-01-26',raya:'2028-02-26'};
export const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],MONTHS='January February March April May June July August September October November December'.split(' ');
export function date(day){if(day<99)return new Date(Date.UTC(2027,0,3+day));const n=day-99,w=Math.floor(n/7),W=Date.parse(WEEKS[w%WEEKS.length]);return new Date(W+Math.floor(w/WEEKS.length)*364*DAY+n%7*DAY)}
// days from this day to the feast (below 0: since it), and is it the fasting month: the 30 days before Raya
export const toFeast=(day,k)=>{const n=Math.round((Date.parse((day<99?FEASTS:NEXT)[k])-date(day))/DAY);return((n+182)%364+364)%364-182};
export const fasting=day=>{const n=toFeast(day,'raya');return n>0&&n<31};
// m 1 to 12, d day of the month, w 0 Monday to 6 Sunday; feast: today's; soon: a feast at most 4 days ahead, after: one at most 4 days ago
export function cal(day){const t=date(day),o={m:t.getUTCMonth()+1,d:t.getUTCDate(),w:(day-1)%7};const F=day<99?FEASTS:NEXT;for(const k in F){const n=toFeast(day,k);if(!n)o.feast=k;else if(n>0&&n<5)o.soon=k;else if(n<0&&n>-5)o.after=k}if(fasting(day))o.fast=1;return o}
export const label=day=>{const c=cal(day);return $t`${DAYS[c.w].slice(0,3)} ${c.d} ${MONTHS[c.m-1].slice(0,3)}`};
// what the wall calendars in the rooms show; main.js keeps it at the day of the player
export const today={m:1,d:7,w:3};
export const page=()=>[String(today.d),['ISNIN  MONDAY','SELASA  TUESDAY','RABU  WEDNESDAY','KHAMIS  THURSDAY','JUMAAT  FRIDAY','SABTU  SATURDAY','AHAD  SUNDAY'][today.w],['JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN','JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER'][today.m-1]];
