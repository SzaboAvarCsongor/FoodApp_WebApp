import { useState } from "react";
import { Clock } from "lucide-react";
import { useData } from "../context/DataContext";
import { saveHappyHour } from "../services/api";

// discount options the restaurant can choose
const percents = [0, 10, 15, 20, 25, 30];

function HappyHourPanel({ restaurant }) {
  const { reload } = useData();
  const current = restaurant.happyHour;

  const [percent, setPercent] = useState(current.percent);
  const [start, setStart] = useState(current.start || "14:00");
  const [end, setEnd] = useState(current.end || "17:00");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // save the settings and reload the restaurant
  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await saveHappyHour({ percent: Number(percent), start, end });
      await reload();
      setMessage("Mentve.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <h2>Happy Hour</h2>

      <p className="panel-empty" style={{ marginBottom: 16 }}>
        {current.percent > 0
          ? `Jelenleg: −${current.percent}% minden nap ${current.start}–${current.end} között.`
          : "Jelenleg nincs beállítva Happy Hour."}
      </p>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Kedvezmény</span>
          <select value={percent} onChange={(event) => setPercent(event.target.value)}>
            {percents.map((value) => (
              <option key={value} value={value}>
                {value === 0 ? "Kikapcsolva" : `${value}%`}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Kezdete</span>
          <input
            type="time"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            disabled={Number(percent) === 0}
          />
        </label>

        <label className="field">
          <span>Vége</span>
          <input
            type="time"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
            disabled={Number(percent) === 0}
          />
        </label>

        <button className="primary-button form-wide" type="submit" disabled={saving}>
          <Clock size={18} /> {saving ? "Mentés..." : "Happy Hour mentése"}
        </button>
      </form>

      {message && <p className="panel-empty" style={{ marginTop: 12 }}>{message}</p>}
    </section>
  );
}

export default HappyHourPanel;