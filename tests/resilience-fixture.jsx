import React from "react";
import { createRoot } from "react-dom/client";
import { RouteErrorBoundary } from "../src/resilience/RouteErrorBoundary.js";
// React may retry a render automatically, so keep fault active until the test clears it.
let armed = true;
function PersistentFault() { if (armed) throw new Error("Injected persistent fault"); return <p>Recovered content</p>; }
const rootMode = new URLSearchParams(location.search).has("root");
window.clearInjectedFault = () => { armed = false; };
createRoot(document.getElementById("root")).render(rootMode ? <RouteErrorBoundary root><PersistentFault /></RouteErrorBoundary> : <><header>Navigation retained</header><RouteErrorBoundary><PersistentFault /></RouteErrorBoundary><footer>Footer retained</footer></>);
