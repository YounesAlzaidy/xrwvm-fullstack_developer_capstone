import { useEffect, useState } from "react";
import Header from "../Header/Header";
import "./Dealers.css";

export default function Dealers() {
  const [dealers, setDealers] = useState(null);
  const [states, setStates] = useState([]);
  const [state, setState] = useState("All");
  const [error, setError] = useState("");
  const signedIn = Boolean(sessionStorage.getItem("username"));

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = state === "All" ? "" : "/" + encodeURIComponent(state);
    fetch("/djangoapp/get_dealers" + endpoint, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        setDealers(result.dealers);
        if (state === "All") {
          setStates([...new Set(result.dealers.map((dealer) => dealer.state))].sort());
        }
      })
      .catch((failure) => {
        if (failure.name !== "AbortError") setError("Could not load dealerships.");
      });
    return () => controller.abort();
  }, [state]);

  return (
    <div className="dealer-page">
      <Header />
      <main className="dealer-wrap dealer-directory">
        <div className="directory-heading">
          <h1>Dealerships</h1>
          <div className="directory-filter">
            <label htmlFor="state">State</label>
            <select id="state" value={state} onChange={(event) => {
              setDealers(null);
              setError("");
              setState(event.target.value);
            }}>
              <option value="All">All states</option>
              {states.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
        </div>
        {error ? <p role="alert">{error}</p> : dealers === null ? <p>Loading dealerships…</p> : (
          <div className="directory-table">
            <table>
              <thead><tr>
                <th scope="col">Dealership</th><th scope="col">City</th><th scope="col">Address</th>
                <th scope="col">ZIP</th><th scope="col">State</th>
                {signedIn && <th scope="col">Reviews</th>}
              </tr></thead>
              <tbody>{dealers.map((dealer) => (
                <tr key={dealer.id}>
                  <td><a href={`/dealer/${dealer.id}/`}>{dealer.full_name}</a></td>
                  <td>{dealer.city}</td><td>{dealer.address}</td>
                  <td>{dealer.zip}</td><td>{dealer.state}</td>
                  {signedIn && <td><a href={`/postreview/${dealer.id}/`}>Post review</a></td>}
                </tr>
              ))}</tbody>
            </table>
            {dealers.length === 0 && <p>No dealerships found.</p>}
          </div>
        )}
      </main>
    </div>
  );
}
