import { Component } from "react";
import { Link } from "react-router-dom";

class ProjectsErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    /* Intentionally silent in production to avoid leaking internal stack traces
       or module paths to end users. */
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="projects-fallback" role="alert" aria-live="assertive">
          <div className="container">
            <h1 className="projects-fallback__title">
              We couldn&apos;t load projects right now.
            </h1>
            <p className="projects-fallback__text">
              Please refresh the page or return home while we resolve the issue.
            </p>
            <div className="projects-fallback__actions">
              <button
                type="button"
                className="btn btn--primary btn--md"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
              <Link to="/" className="btn btn--outline btn--md">
                Return Home
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ProjectsErrorBoundary;
