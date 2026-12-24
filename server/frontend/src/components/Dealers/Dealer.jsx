import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../Header/Header";
import "./Dealers.css";

export default function Dealer() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function read(endpoint) {
      const response = await fetch(endpoint, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return data;
    }
    Promise.all([read(`/djangoapp/dealer/${id}`), read(`/djangoapp/reviews/dealer/${id}`)])
      .then(([details, reviews]) => setResult({ dealer: details.dealer[0], reviews: reviews.reviews }))
      .catch((failure) => {
        if (failure.name !== "AbortError") setError(failure.message);
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="dealer-page">
      <Header />
      <main className="dealer-wrap dealer-directory">
        <a href="/dealers/">All dealerships</a>
        {error ? <p role="alert">{error}</p> : result === null ? <p>Loading dealership…</p> : (
          <>
            <div className="directory-heading">
              <div>
                <h1>{result.dealer.full_name}</h1>
                <p>{result.dealer.address}, {result.dealer.city}, {result.dealer.state} {result.dealer.zip}</p>
              </div>
              {sessionStorage.getItem("username") && (
                <a className="dealer-button dealer-button-primary" href={`/postreview/${id}/`}>Post review</a>
              )}
            </div>
            <h2>Customer reviews</h2>
            <div className="directory-reviews">
              {result.reviews.length === 0 && <p>No reviews yet.</p>}
              {result.reviews.map((review) => (
                <article key={review.id}>
                  {review.sentiment && <span className="directory-sentiment" data-sentiment={review.sentiment}>{review.sentiment}</span>}
                  <p>{review.review}</p>
                  <footer>{review.name} · {review.car_year} {review.car_make} {review.car_model}</footer>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
