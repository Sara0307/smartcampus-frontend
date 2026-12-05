import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";
import api from "../../api/client";
import type { DashboardStats, StatsPeriod } from "../../api/types";
import { Feedback, field } from "../admin/Management";
export function DashboardPage() {
  const [period, P] = useState<StatsPeriod>("week");
  const q = useQuery<DashboardStats>({
    queryKey: ["stats", period],
    queryFn: async () => (await api.get("/stats", { params: { period } })).data,
  });
  const d = q.data;
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      <label>
        Période
        <select
          className={field}
          value={period}
          onChange={(e) => P(e.target.value as StatsPeriod)}
        >
          <option value="day">Jour</option>
          <option value="week">Semaine</option>
          <option value="month">Mois</option>
        </select>
      </label>
      <Feedback query={q} />
      {d && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              ["Salles totales", d.totalRooms],
              ["Réservations à venir", d.upcomingReservations],
              ["Salles disponibles", d.availableRooms],
              ["Salles occupées", d.occupiedRooms],
            ].map(([k, v]) => (
              <article key={k} className="bg-white border rounded-xl p-5">
                <p>{k}</p>
                <strong className="text-3xl">{v}</strong>
              </article>
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <article className="bg-white p-4 rounded-xl">
              <h2>Salles les plus demandées</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={d.topRooms}>
                  <XAxis dataKey="roomName" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" name="Réservations" />
                </BarChart>
              </ResponsiveContainer>
            </article>
            <article className="bg-white p-4 rounded-xl">
              <h2>Réservations par période</h2>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={d.timeline}>
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line dataKey="count" stroke="#2563eb" name="Réservations" />
                </LineChart>
              </ResponsiveContainer>
            </article>
            <article className="bg-white p-4 rounded-xl">
              <h2>Répartition par rôle</h2>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={d.byRole}
                    dataKey="count"
                    nameKey="role"
                    fill="#2563eb"
                    label
                  />
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </article>
          </div>
        </>
      )}
    </section>
  );
}
