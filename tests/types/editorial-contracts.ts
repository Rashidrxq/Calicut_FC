import type { Player, Fixtures, Product, Coordinate } from "../../src/data/contracts";
import { squad, fixtures, products, globeDots } from "../../src/data/editorial";
const player: Player | undefined = squad[0];
const season: Fixtures = fixtures;
const product: Product | undefined = products[0];
const coordinate: Coordinate | undefined = globeDots[0];
// @ts-expect-error unknown position is not valid
const badPosition: Player["position"] = "OTHER";
// @ts-expect-error score must contain exactly two values
const badScore: Fixtures["results"][number]["score"] = [1];
// @ts-expect-error product category must be recognized
const badCategory: Product["category"] = "Other";
// @ts-expect-error data adapter exposes readonly collections
squad.push(player);
// @ts-expect-error kickoff may be unconfirmed
const kickoff: string = season.upcoming[0].kickoff;
