import { Link } from "react-router-dom";

export default function Error404Page() {
  return (
    <main className="container">
      <div className="card">
        <h1>404 - Page Not Found</h1>
        <p>Sorry, we could not find the page you are looking for.</p>
        <Link to="/" className="btn btn-red">Back to Home</Link>
      </div>
    </main>
  );
}