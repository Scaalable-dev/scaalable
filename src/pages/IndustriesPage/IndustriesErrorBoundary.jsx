import { Component } from "react";
import { Link } from "react-router-dom";

import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";

export class IndustriesErrorBoundary extends Component {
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
          className="ind-error-fallback"
          role="alert"
          aria-live="assertive"
        >
          <Container>
            <div className="ind-error-fallback__box">
              <h1 className="ind-error-fallback__title">
                Unable to display industries right now.
              </h1>
              <p className="ind-error-fallback__desc">
                Please retry loading this view or return to the homepage.
              </p>
              <div className="ind-error-fallback__actions">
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
