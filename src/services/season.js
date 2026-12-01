// Christmas runs 1 to 26 December on its own. An admin can switch it off, or switch it on early to preview it.
export const SEASON_OPTIONS=[['auto','Automatic (1 to 26 December)'],['off','Off'],['on','On now (preview)']];
export const inChristmas=(d=new Date())=>d.getMonth()===11&&d.getDate()<=26;
export const activeSeason=(setting='auto',now=new Date())=>setting==='off'?null:(setting==='on'||inChristmas(now))?'christmas':null;