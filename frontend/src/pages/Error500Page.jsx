import { Link } from "react-router-dom";

export default function Error500Page() {
  return (
    <main className="container">
      <div className="card">
        <h1>500 - Server Error</h1>
        <p>Something went wrong on our side. Please try again in a moment.</p>
        <Link to="/" className="btn btn-red">Go to Home</Link>
      </div>
    </main>
  );
}