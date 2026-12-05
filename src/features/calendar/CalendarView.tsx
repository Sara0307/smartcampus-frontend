import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../api/client";
import type { Reservation, Room } from "../../api/types";
import { Feedback, field, action } from "../admin/Management";
const day = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shift = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export function CalendarView() {
  const [date, D] = useState(day(new Date()));
  const [week, W] = useState(true);
  const [room, R] = useState("");
  const [person, P] = useState("");
  const [selected, S] = useState<Reservation | null>(null);
  const start = new Date(date + "T00:00:00");
  const days = Array.from({ length: week ? 7 : 1 }, (_, i) => shift(start, i));
  const rooms = useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => (await api.get("/rooms")).data,
  });
  const q = useQuery<Reservation[]>({
    queryKey: ["reservations", "calendar", date, week, room],
    queryFn: async () =>
      (
        await api.get("/reservations", {
          params: {
            from: start.toISOString(),
            to: shift(start, days.length).toISOString(),
            roomId: room || undefined,
            status: "CONFIRMED",
          },
        })
      ).data,
  });
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Calendrier des salles</h1>
      <div className="flex flex-wrap gap-2">
        <button
          className={action}
          onClick={() => D(day(shift(start, -days.length)))}
        >
          Précédent
        </button>
        <button className={action} onClick={() => D(day(new Date()))}>
          Aujourd’hui
        </button>
        <button
          className={action}
          onClick={() => D(day(shift(start, days.length)))}
        >
          Suivant
        </button>
        <button aria-pressed={!week} onClick={() => W(false)}>
          Jour
        </button>
        <button aria-pressed={week} onClick={() => W(true)}>
          Semaine
        </button>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <input
          aria-label="Date"
          type="date"
          className={field}
          value={date}
          onChange={(e) => {
            if (e.target.value) D(e.target.value);
          }}
        />
        <select
          aria-label="Salle"
          className={field}
          value={room}
          onChange={(e) => R(e.target.value)}
        >
          <option value="">Toutes les salles</option>
          {rooms.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Utilisateur"
          className={field}
          placeholder="Filtrer par utilisateur"
          value={person}
          onChange={(e) => P(e.target.value)}
        />
      </div>
      <Feedback query={rooms} />
      <Feedback query={q} />
      {selected && (
        <article className="bg-white border p-4 rounded-xl">
          <h2 className="font-bold">{selected.roomName}</h2>
          <p>
            {selected.userName} ·{" "}
            {new Date(selected.startTime).toLocaleString("fr-FR")} –{" "}
            {new Date(selected.endTime).toLocaleString("fr-FR")}
          </p>
          <button onClick={() => S(null)}>Fermer</button>
        </article>
      )}
      <div className="overflow-x-auto">
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${days.length},minmax(150px,1fr))`,
          }}
        >
          {days.map((d) => {
            const items =
              q.data?.filter(
                (r) =>
                  new Date(r.startTime) < shift(d, 1) &&
                  new Date(r.endTime) > d &&
                  r.userName.toLowerCase().includes(person.toLowerCase()),
              ) ?? [];
            return (
              <article
                key={day(d)}
                className="bg-white rounded-xl border p-3 min-h-48 space-y-2"
              >
                <h2 className="font-bold">
                  {d.toLocaleDateString("fr-FR", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </h2>
                {items
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((r) => (
                    <button
                      key={r.id}
                      className="block w-full text-left bg-blue-100 text-blue-900 p-2 rounded"
                      onClick={() => S(r)}
                    >
                      {r.roomName}
                      <br />
                      {new Date(r.startTime).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      –{" "}
                      {new Date(r.endTime).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      <br />
                      Occupée
                    </button>
                  ))}
                {q.isSuccess && !items.length && (
                  <p className="text-sm text-slate-500">Aucune réservation</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
      <Link className={action} to={room ? `/rooms/${room}/book` : "/rooms"}>
        Nouvelle réservation
      </Link>
    </section>
  );
}
