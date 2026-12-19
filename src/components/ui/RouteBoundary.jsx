import { Component } from 'react';

export class RouteBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback) return this.props.fallback;
    return (
      <section className="min-h-screen bg-ink px-6 pt-40 pb-24">
        <h1 className="serif text-5xl">This page couldn’t load</h1>
        <p className="mt-5 text-white/75">Try reloading, or use the navigation to open another page.</p>
        <button className="gold-button mt-6" type="button" onClick={() => window.location.reload()}>Reload page</button>
      </section>
    );
  }
}
