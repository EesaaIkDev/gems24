import React from "react";
import LoadError from "@/components/common/LoadError";

/** A crash in one screen shows a way out instead of a blank app. */
export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Screen crashed", error, info);
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <LoadError
        title="Something went wrong"
        description="This screen hit a problem. Reload it to carry on."
        onRetry={() => window.location.reload()}
      />
    );
  }
}