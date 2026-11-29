import { Component, createElement as h } from "react";

// A failed route must not remove the navigation or footer.
export class RouteErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  retry = () => this.setState({ failed: false });
  render() {
    if (!this.state.failed) return this.props.children;
    return h(this.props.root ? "main" : "section", { className: "wrap block", role: "alert" },
      h("h1", null, "Page temporarily unavailable"),
      h("p", null, "Please try again or return home."),
      h("button", { type: "button", onClick: this.retry }, "Try again"),
      h("p", null, h("a", { href: "/" }, "Return home")));
  }
}
