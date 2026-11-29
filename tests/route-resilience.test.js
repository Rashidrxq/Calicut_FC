import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RouteErrorBoundary } from "../src/resilience/RouteErrorBoundary.js";
test("healthy boundary preserves child markup without wrapper", () => {
  const child = createElement("article", null, "Healthy");
  assert.equal(renderToStaticMarkup(createElement(RouteErrorBoundary, null, child)), renderToStaticMarkup(child));
});
test("failure state renders accessible recovery controls and retry clears state", () => {
  const b = new RouteErrorBoundary({ children: createElement("article", null, "Healthy") });
  b.state = RouteErrorBoundary.getDerivedStateFromError(new Error("fault"));
  const markup = renderToStaticMarkup(b.render());
  assert.match(markup, /role="alert"/);
  assert.match(markup, /Try again/);
  assert.match(markup, /href="\/"/);
  assert.doesNotMatch(markup, /fault/);
  b.setState = patch => { b.state = { ...b.state, ...patch }; };
  b.retry();
  assert.equal(b.state.failed, false);
  assert.equal(b.render(), b.props.children);
});
