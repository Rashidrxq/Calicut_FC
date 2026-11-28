const positions = { GK: "goalkeeper", DEF: "defender", MID: "midfielder", FWD: "forward" };
const countries = { IND: "India", ARG: "Argentina", BRA: "Brazil" };
export function playerMetadata(player) {
  const role = positions[player.position] || "footballer";
  const country = countries[player.country];
  const identity = player.name + ", Calicut FC " + role + (country ? " from " + country : "");
  const details = Number.isInteger(player.number) ? ". Shirt number " + player.number : "";
  const hasStats = Object.values(player.stats || {}).some(Number.isFinite);
  return [player.name + " | Calicut FC " + role, identity + details + ". " +
    (hasStats ? "View archived Super League Kerala season statistics." : "Explore the first-team player profile.")];
}
export function playerSocialImage(player, origin) {
  const photo = player?.photo;
  return photo ? {url:origin+"/"+photo.replace(/^\/+/, ""), alt:player.name+" portrait"} :
    {url:origin+"/crest.webp",alt:"Calicut FC crest"};
}
