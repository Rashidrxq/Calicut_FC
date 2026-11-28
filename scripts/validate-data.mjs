import { validateRepository } from "./data-validation.mjs";
import { resolve } from "node:path";
const errors=validateRepository(resolve("."));
if(errors.length){console.error("Editorial validation failed:\n"+errors.join("\n"));process.exitCode=1;}else console.log("Validated all eight editorial datasets");
