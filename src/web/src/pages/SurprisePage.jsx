import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ShoppingBag, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { fetchSurprise } from "../services/api";
import "./Dashboard.css";
import "./SurprisePage.css";

function SurprisePage({ onAddMany, onAuthClick }) {
  const { user } = useAuth();
  const { publicRestaurants: restaurants } = useData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    restaurantId: "",
    budget: "80",
    calories: "900",
    protein: "",
    wish: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // update one field of the form
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  // ask the backend for a menu
  async function generate() {
    setLoading(true);
    setError("");

    try {
      const data = await fetchSurprise({
        restaurantId: form.restaurantId,
        budget: Number(form.budget),
        calories: Number(form.calories),
        protein: Number(form.protein) || 0,
        wish: form.wish.trim(),
      });
      setResult({ ...data, restaurantId: form.restaurantId });
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    generate();
  }

  // put the whole menu into the cart and open it
  function handleAddAll() {
    const added = onAddMany(result.restaurantId, result.items);
    if (added) navigate("/cart");
  }

  const isCustomer = user?.role === "CUSTOMER";

  return (
    <main className="surprise-page">
      <div className="dash-header">
        <span className="eyebrow">SURPRISE MEAL</span>
        <h1>Lepj meg egy menüvel</h1>
        <p>
          Add meg a keretösszeget és a kalóriacélt, mi pedig összeállítunk egy
          rendelést az étterem étlapjából.
        </p>
      </div>

      {!user ? (
        <div className="empty-state">
          <span>✨</span>
          <h3>Jelentkezz be a használathoz</h3>
          <p>A Surprise Meal vásárlói fiókkal érhető el.</p>
          <button className="primary-button" onClick={onAuthClick}>
            Bejelentkezés / Regisztráció
          </button>
        </div>
      ) : !isCustomer ? (
        <p className="panel-empty">A Surprise Meal csak vásárlói fiókkal használható.</p>
      ) : (
        <>
          <form className="panel sx-form" onSubmit={handleSubmit}>
            <label className="field sx-wide">
              <span>Étterem</span>
              <select
                name="restaurantId"
                value={form.restaurantId}
                onChange={handleChange}
                required
              >
                <option value="">Válassz éttermet</option>
                {restaurants.map((restaurant) => (
                  <option key={restaurant.id} value={restaurant.id}>
                    {restaurant.emoji} {restaurant.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Keretösszeg (lej, szállítás nélkül)</span>
              <input
                type="number"
                min="10"
                max="2000"
                name="budget"
                value={form.budget}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span>Kalóriacél (kcal)</span>
              <input
                type="number"
                min="100"
                max="6000"
                name="calories"
                value={form.calories}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span>Minimum fehérje (g, nem kötelező)</span>
              <input
                type="number"
                min="0"
                max="300"
                name="protein"
                value={form.protein}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              <span>Kívánság (nem kötelező)</span>
              <input
                name="wish"
                value={form.wish}
                onChange={handleChange}
                placeholder="Pl. inkább húsmentes"
                maxLength={120}
              />
            </label>

            <button className="primary-button sx-wide" type="submit" disabled={loading}>
              <Sparkles size={18} /> {loading ? "Összeállítom..." : "Lepj meg!"}
            </button>
          </form>

          {error && <p className="auth-error">{error}</p>}

          {result && (
            <section className="panel sx-result">
              <div className="sx-head">
                <h2>A te menüd</h2>
                <span className="badge badge-role">
                  {result.source === "ai" ? "AI ajánlás" : "Automatikus ajánlás"}
                </span>
              </div>

              <p className="sx-message">{result.message}</p>

              <ul className="sx-items">
                {result.items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.qty} × {item.name}
                    </span>
                    <span>{item.price * item.qty} lej</span>
                  </li>
                ))}
              </ul>

              <div className="sx-totals">
                <strong>Összesen: {result.totals.price} lej</strong>
                <div className="sx-macros">
                  <span>{result.totals.calories} kcal</span>
                  <span>F {result.totals.protein} g</span>
                  <span>Sz {result.totals.carbs} g</span>
                  <span>Zs {result.totals.fat} g</span>
                </div>
              </div>

              <div className="sx-actions">
                <button className="primary-button" onClick={handleAddAll}>
                  <ShoppingBag size={18} /> Kosárba az egészet
                </button>
                <button className="reorder-button" onClick={generate} disabled={loading}>
                  <RefreshCw size={16} /> Másik ötlet
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default SurprisePage;