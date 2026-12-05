
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../api";

const API_URL = `${API_BASE_URL}/api/scrapes`;

export default function Results() {
  const { id } = useParams();
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchResult() {
      if (!token) {
        navigate("/login");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          logout();
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Could not load result.");
        }

        setResult(data);
      } catch (err) {
        setError(
          err.message === "Failed to fetch"
            ? "Cannot connect to the backend. Check that the server is running."
            : err.message
        );
      } finally {
        setLoading(false);
      }
    }

    fetchResult();
  }, [id, token, logout, navigate]);

  if (loading) {
    return (
      <main className="page-container inner-page">
        <p>Loading website results...</p>
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="page-container inner-page">
        <section className="empty-state">
          <h2>Unable to load results</h2>
          <p>{error || "Record not found."}</p>
          <Link className="primary-button button-link" to="/history">
            Back to History
          </Link>
        </section>
      </main>
    );
  }

  const headings = result.headings || [];
  const links = result.links || [];
  const products = result.products || [];

  return (
    <main className="page-container inner-page">
      <Link className="back-link" to="/history">
        ← Back to History
      </Link>

      <div className="page-title-row results-title">
        <div>
          <span className="eyebrow">SCRAPE REPORT</span>
          <h1>Website Details</h1>
          <p>Information extracted and saved in your MongoDB database.</p>
        </div>

        <span className="status-pill">Saved record</span>
      </div>

      <section className="summary-grid">
        <article className="summary-card">
          <span>Website URL</span>
          <strong className="break-text">{result.url}</strong>
        </article>

        <article className="summary-card">
          <span>Page title</span>
          <strong>{result.pageTitle}</strong>
        </article>

        <article className="summary-card">
          <span>Date and time</span>
          <strong>
            {new Date(result.scrapedDate).toLocaleString()}
          </strong>
        </article>
      </section>

      <div className="details-grid">
        <section className="table-card detail-card">
          <div className="table-heading">
            <div>
              <h2>Page headings</h2>
              <p>{headings.length} headings</p>
            </div>
          </div>

          {headings.length === 0 ? (
            <p className="demo-note">No headings available.</p>
          ) : (
            <ol className="heading-list">
              {headings.map((heading, index) => (
                <li key={index}>
                  <span>H{index === 0 ? 1 : 2}</span>
                  {heading}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="table-card detail-card">
          <div className="table-heading">
            <div>
              <h2>Page links</h2>
              <p>{links.length} links</p>
            </div>
          </div>

          {links.length === 0 ? (
            <p className="demo-note">No links available.</p>
          ) : (
            <div className="links-list">
              {links.map((link, index) => {
                const linkUrl =
                  typeof link === "string" ? link : link.url;

                const linkText =
                  typeof link === "string"
                    ? link
                    : link.text || link.url;

                return (
                  <div className="result-link" key={index}>
                    <span>↗</span>
                    <div>
                      <strong>{linkText || "Untitled link"}</strong>
                      {linkUrl && (
                        <p className="break-text">
                          <a
                            href={linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {linkUrl}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="table-card detail-card">
        <div className="table-heading">
          <div>
            <h2>Extracted menu items / products</h2>
            <p>{products.length} items found</p>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="demo-note">
            No menu items or products were detected on this website.
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Description</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product, index) => (
                  <tr key={index}>
                    <td>{product.name || "Unnamed item"}</td>
                    <td>{product.price || "Not available"}</td>
                    <td>
                      {product.description || "No description available"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="demo-note">
        Extracted information reflects the HTML content available on the
        submitted website at the time of scraping.
      </p>
    </main>
  );
}
