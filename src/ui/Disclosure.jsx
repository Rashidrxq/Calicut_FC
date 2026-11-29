import React from "react";
// Native details keeps keyboard and browser disclosure behavior.
export function Disclosure({question,children}) {
  return <details><summary>{question}</summary><p>{children}</p></details>;
}
