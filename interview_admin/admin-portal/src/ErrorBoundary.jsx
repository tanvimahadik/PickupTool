import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: "2rem",
          fontFamily: "sans-serif",
          maxWidth: "600px",
          margin: "2rem auto",
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}>
          <h1 style={{ color: "#b91c1c", marginBottom: "1rem" }}>Something went wrong</h1>
          <p style={{ color: "#555", marginBottom: "1rem" }}>
            The app hit an error. Try refreshing the page. If the backend is not running, start it with <code>npm run server</code>.
          </p>
          <pre style={{ background: "#f3f4f6", padding: "1rem", fontSize: "12px", overflow: "auto" }}>
            {this.state.error?.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: "1rem", padding: "8px 16px", cursor: "pointer" }}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
