import { useEffect, useState } from "react";
import api from "../api";

import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";

import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import { enGB } from "date-fns/locale/en-GB";

import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = {
  "en-GB": enGB,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState(Views.MONTH);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [actualAmount, setActualAmount] = useState("");

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    const res = await api.get("/calendar");

    const mapped = res.data.map((item) => {
      const start = new Date(`${item.date}T09:00:00`);
      const end = new Date(`${item.date}T10:00:00`);

      return {
        title:
          item.type === "income"
            ? `${item.name} +${money(item.amount)}`
            : `${item.name} -${money(item.amount)}`,
        start,
        end,
        resource: item,
      };
    });

    setEvents(mapped);
  }

  function openEvent(event) {
    setSelectedEvent(event);
    setActualAmount(event.resource.amount);
  }

  async function saveOverride() {
    if (!selectedEvent || actualAmount === "") return;

    const item = selectedEvent.resource;

    try {
      if (item.type === "income") {
        await api.post("/overrides/income", {
          income_id: item.source_id,
          original_due_date: item.date,
          actual_amount: actualAmount,
        });
      }

      if (item.type === "expense") {
        await api.post("/overrides/expense", {
          expense_id: item.source_id,
          original_due_date: item.date,
          actual_amount: actualAmount,
        });
      }

      setSelectedEvent(null);
      setActualAmount("");
      await loadEvents();
      alert("Override saved.");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Override failed.");
    }
  }

  return (
    <div className="panel">
      <h2>Calendar</h2>

      {selectedEvent && (
        <div className="modalOverlay" onClick={() => setSelectedEvent(null)}>
          <div className="modalBox" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedEvent.resource.name}</h3>

            <p>
              <strong>Type:</strong> {selectedEvent.resource.type}
            </p>

            <p>
              <strong>Date:</strong> {selectedEvent.resource.date}
            </p>

            <p>
              <strong>Forecast Amount:</strong>{" "}
              {money(selectedEvent.resource.forecast_amount)}
            </p>

            <p>
              <strong>Current Amount:</strong>{" "}
              {money(selectedEvent.resource.amount)}
            </p>

            <p>
              <strong>Category:</strong>{" "}
              {selectedEvent.resource.category || "-"}
            </p>

            <p>
              <strong>Manual Override:</strong>{" "}
              {selectedEvent.resource.is_manual ? "Yes" : "No"}
            </p>

            <label>
              <strong>Actual Amount</strong>
              <input
                type="number"
                step="0.01"
                value={actualAmount}
                onChange={(e) => setActualAmount(e.target.value)}
                style={{
                  width: "100%",
                  marginTop: "8px",
                  marginBottom: "12px",
                  padding: "10px",
                }}
              />
            </label>

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={saveOverride}>Save Override</button>

              <button onClick={() => setSelectedEvent(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ height: "800px" }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          date={date}
          view={view}
          views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
          onNavigate={(newDate) => setDate(newDate)}
          onView={(newView) => setView(newView)}
          onSelectEvent={openEvent}
          popup
        />
      </div>
    </div>
  );
}