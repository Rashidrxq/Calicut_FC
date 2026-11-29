import squad from "../data/squad.json";
import {createMetadata} from "./routes/registry.js";
export const metadata=createMetadata(squad);
