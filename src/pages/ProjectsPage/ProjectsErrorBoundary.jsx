import { Component } from "react";
import { Link } from "react-router-dom";

import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";

export class ProjectsErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="prj-error-fallback"
          role="alert"
          aria-live="assertive"
        >
          <Container>
            <div className="prj-error-fallback__box">
              <h1 className="prj-error-fallback__title">
                Unable to display projects right now.
              </h1>
              <p className="prj-error-fallback__desc">
                Please retry loading this view or return to the homepage.
              </p>
              <div className="prj-error-fallback__actions">
                <Button onClick={this.handleReset} size="md">
                  Try Again
                </Button>
                <Button as={Link} to="/" variant="outline" size="md">
                  Back to Home
                </Button>
              </div>
            </div>
          </Container>
        </section>
      );
    }

    return this.props.children;
  }
}
