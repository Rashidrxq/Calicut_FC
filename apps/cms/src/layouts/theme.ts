export type Theme='light'|'dark'|'system';
export const themeKey='calicut-cms-theme';
export function parseTheme(value:unknown):Theme{return value==='light'||value==='dark'||value==='system'?value:'system'}
export function resolveTheme(value:Theme,prefersDark:boolean):'light'|'dark'{return value==='system'?(prefersDark?'dark':'light'):value}
export function readTheme():Theme{try{return parseTheme(localStorage.getItem(themeKey))}catch{return 'system'}}
export function writeTheme(value:Theme){try{localStorage.setItem(themeKey,value)}catch{/* restricted storage: retain session preference */}}
