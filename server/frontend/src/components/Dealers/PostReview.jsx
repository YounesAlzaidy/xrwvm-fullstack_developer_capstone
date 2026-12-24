import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../Header/Header";
import { authRequest } from "../../authClient";
import "./Dealers.css";

export default function PostReview() {
  const { id } = useParams();
  const [dealer, setDealer] = useState("");
  const [cars, setCars] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function read(endpoint) {
      const response = await fetch(endpoint, { signal: controller.signal });
      if (!response.ok) throw new Error();
      return response.json();
    }
    Promise.all([read(`/djangoapp/dealer/${id}`), read("/djangoapp/get_cars")])
      .then(([details, catalog]) => {
        setDealer(details.dealer[0].full_name);
        setCars(catalog.CarModels);
      })
      .catch((failure) => {
        if (failure.name !== "AbortError") setError("Could not load the dealership or car catalog.");
      });
    return () => controller.abort();
  }, [id]);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const { CarMake, CarModel } = JSON.parse(fields.get("car"));
    setSaving(true);
    setError("");
    try {
      await authRequest("add_review", {
        dealership: id,
        review: fields.get("review").trim(),
        purchase: true,
        purchase_date: fields.get("date"),
        car_make: CarMake,
        car_model: CarModel,
        car_year: Number(fields.get("year")),
      });
      window.location.assign(`/dealer/${id}/`);
    } catch (failure) {
      setError(failure.message);
      setSaving(false);
    }
  }

  return (
    <div className="dealer-page">
      <Header />
      <main className="dealer-wrap dealer-directory">
        <a href={`/dealer/${id}/`}>Back to dealership</a>
        <h1>Post a review</h1>
        {dealer && <p>{dealer}</p>}
        {sessionStorage.getItem("username") ? (
          <form className="directory-form" onSubmit={submit}>
            <label htmlFor="review">Review</label>
            <textarea id="review" name="review" required rows={5} />
            <label htmlFor="date">Purchase date</label>
            <input id="date" name="date" type="date" required />
            <label htmlFor="car">Car make and model</label>
            <select id="car" name="car" required defaultValue="">
              <option value="" disabled>Choose a car</option>
              {cars.map((car) => (
                <option key={JSON.stringify(car)} value={JSON.stringify(car)}>{car.CarMake} {car.CarModel}</option>
              ))}
            </select>
            <label htmlFor="year">Car year</label>
            <input id="year" name="year" type="number" min={2015} max={2023} required />
            {error && <p role="alert">{error}</p>}
            <button className="dealer-button dealer-button-primary" disabled={saving || !dealer}>Post review</button>
          </form>
        ) : <p><a href="/login/">Log in</a> to post a review.</p>}
      </main>
    </div>
  );
}
