import {playerSocialImage} from "../src/seo/player-seo.mjs";
const choices={
 home:["champions.webp","Calicut FC championship celebration"],
 squad:["season-launch.webp","Calicut FC squad launch"],
 fixtures:["match.webp","Calicut FC match photography"],
 news:["shield.webp","Calicut FC league shield coverage"],
 club:["champions.webp","Calicut FC championship celebration"],
 "club/identity":["home-kit.webp","Calicut FC home shirt"],
 "club/management":["season-launch.webp","Calicut FC season launch"],
 "club/partners":["home-kit.webp","Calicut FC home shirt"],
 "club/honours":["champions.webp","Calicut FC championship celebration"]
};
export const socialFiles=[...new Set(Object.values(choices).map(([file])=>file))];
export function pageSocialImage(page,player,origin){
 if(player)return playerSocialImage(player,origin);
 const choice=choices[page];
 return choice?{url:origin+"/social/"+choice[0],alt:choice[1]}:playerSocialImage(null,origin);
}
