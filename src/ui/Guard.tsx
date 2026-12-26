import React from 'react';

/** Catches a crash in one part of the screen so it never takes the whole app down. */
export class Guard extends React.Component<{ children: React.ReactNode; fallback?: (retry: () => void) => React.ReactNode; onFail?: () => void }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.bad ? this.props.fallback?.(() => this.setState({ bad: false })) ?? null : this.props.children; }
}
