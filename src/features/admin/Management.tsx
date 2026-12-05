import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import type {
  User,
  UserRole,
  Reservation,
  AppNotification,
  Room,
} from "../../api/types";
import { useAuth } from "../auth/AuthContext";
import { apiErrorMessage } from "../../lib/apiError";
import { Link } from "react-router-dom";
export const field = "border rounded-lg p-2 bg-white w-full";
export const action =
  "bg-primary text-white rounded-lg px-4 py-2 disabled:opacity-50";
export function Feedback({
  query,
}: {
  query: { isLoading: boolean; isError: boolean; refetch: () => unknown };
}) {
  return query.isLoading ? (
    <p>Chargement…</p>
  ) : query.isError ? (
    <p role="alert">
      Erreur de chargement.{" "}
      <button onClick={() => query.refetch()}>Réessayer</button>
    </p>
  ) : null;
}
export function useWrite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      path,
      body,
      method = "patch",
    }: {
      path: string;
      body?: unknown;
      method?: "patch" | "post";
    }) => api[method](path, body),
    onSuccess: () => qc.invalidateQueries(),
  });
}
export function Result({
  mutation,
}: {
  mutation: { isError: boolean; error: unknown; isSuccess: boolean };
}) {
  return (
    <>
      {mutation.isError && (
        <p role="alert" className="text-red-700">
          {apiErrorMessage(mutation.error, "Action impossible")}
        </p>
      )}
      {mutation.isSuccess && (
        <p role="status" className="text-green-700">
          Modification enregistrée.
        </p>
      )}
    </>
  );
}
export function UsersPage() {
  const { user } = useAuth();
  const [search, S] = useState("");
  const [role, R] = useState("");
  const [active, A] = useState("");
  const q = useQuery<User[]>({
    queryKey: ["users", search, role, active],
    queryFn: async () =>
      (await api.get("/users", { params: { search, role, active } })).data,
  });
  const m = useWrite();
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Gestion des utilisateurs</h1>
      <div className="grid sm:grid-cols-3 gap-3">
        <input
          className={field}
          aria-label="Recherche"
          placeholder="Nom ou e-mail"
          value={search}
          onChange={(e) => S(e.target.value)}
        />
        <select
          className={field}
          aria-label="Rôle"
          value={role}
          onChange={(e) => R(e.target.value)}
        >
          <option value="">Tous les rôles</option>
          {["ETUDIANT", "ENSEIGNANT", "ADMIN"].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Statut"
          value={active}
          onChange={(e) => A(e.target.value)}
        >
          <option value="">Tous les comptes</option>
          <option value="true">Actifs</option>
          <option value="false">Désactivés</option>
        </select>
      </div>
      <Feedback query={q} />
      <Result mutation={m} />
      {q.data?.length === 0 && <p>Aucun utilisateur.</p>}
      <div className="overflow-x-auto bg-white rounded-xl">
        <table className="w-full text-left">
          <thead>
            <tr>
              {["Nom", "E-mail", "Rôle", "Compte"].map((x) => (
                <th className="p-3" key={x}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {q.data?.map((u) => (
              <tr className="border-t" key={u.id}>
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select
                    aria-label={`Rôle de ${u.name}`}
                    className={field}
                    value={u.role}
                    disabled={u.id === user?.id || m.isPending}
                    onChange={(e) => {
                      const role = e.target.value as UserRole;
                      if (confirm("Modifier le rôle ?"))
                        m.mutate({ path: `/users/${u.id}`, body: { role } });
                    }}
                  >
                    {["ETUDIANT", "ENSEIGNANT", "ADMIN"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <button
                    className={action}
                    disabled={u.id === user?.id || m.isPending}
                    onClick={() => {
                      if (confirm("Modifier le statut du compte ?"))
                        m.mutate({
                          path: `/users/${u.id}`,
                          body: { active: u.active === false },
                        });
                    }}
                  >
                    {u.active === false ? "Activer" : "Désactiver"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function NotificationsPage() {
  const q = useQuery<AppNotification[]>({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/notifications")).data,
  });
  const m = useWrite();
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <button
        className={action}
        disabled={m.isPending || !q.data?.some((n) => !n.read)}
        onClick={() =>
          m.mutate({ path: "/notifications/read-all", method: "post" })
        }
      >
        Tout marquer comme lu
      </button>
      <Feedback query={q} />
      <Result mutation={m} />
      {q.data?.length === 0 && <p>Aucune notification.</p>}
      {q.data?.map((n) => (
        <article
          key={n.id}
          className={`p-4 rounded-xl border ${n.read ? "bg-white" : "bg-blue-50"}`}
        >
          <h2 className="font-bold">{n.title}</h2>
          <p>{n.message}</p>
          <small>{new Date(n.createdAt).toLocaleString("fr-FR")}</small>
          {!n.read && (
            <button
              className="ml-4 underline"
              disabled={m.isPending}
              onClick={() => m.mutate({ path: `/notifications/${n.id}/read` })}
            >
              Marquer comme lu
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
const local = (s: string) => {
  const d = new Date(s);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
export function ReservationEditor({
  item,
  close,
}: {
  item: Reservation;
  close: () => void;
}) {
  const [roomId, R] = useState(item.roomId);
  const [start, S] = useState(local(item.startTime));
  const [end, E] = useState(local(item.endTime));
  const [purpose, P] = useState(item.purpose ?? "");
  const q = useQuery<Room[]>({
    queryKey: ["rooms", "active"],
    queryFn: async () =>
      (await api.get("/rooms", { params: { status: "ACTIVE" } })).data,
  });
  const m = useWrite();
  const valid =
    !!start &&
    !!end &&
    new Date(start) > new Date() &&
    new Date(end) > new Date(start);
  return (
    <form
      className="space-y-3 p-4 border rounded-xl bg-white"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid)
          m.mutate(
            {
              path: `/reservations/${item.id}`,
              body: {
                roomId,
                startTime: new Date(start).toISOString(),
                endTime: new Date(end).toISOString(),
                purpose,
              },
            },
            { onSuccess: close },
          );
      }}
    >
      <h2 className="font-bold">Modifier la réservation</h2>
      <Feedback query={q} />
      <label>
        Salle
        <select
          className={field}
          value={roomId}
          onChange={(e) => R(e.target.value)}
        >
          {q.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Début
        <input
          className={field}
          type="datetime-local"
          required
          value={start}
          onChange={(e) => S(e.target.value)}
        />
      </label>
      <label>
        Fin
        <input
          className={field}
          type="datetime-local"
          required
          value={end}
          onChange={(e) => E(e.target.value)}
        />
      </label>
      <label>
        Motif
        <input
          className={field}
          value={purpose}
          onChange={(e) => P(e.target.value)}
        />
      </label>
      <Result mutation={m} />
      <button
        className={action}
        disabled={
          !valid || m.isPending || !q.data?.some((r) => r.id === roomId)
        }
      >
        Enregistrer
      </button>{" "}
      <button type="button" onClick={close}>
        Fermer
      </button>
    </form>
  );
}
export function AdminReservations() {
  const [search, S] = useState("");
  const [status, T] = useState("");
  const [edit, E] = useState<Reservation | null>(null);
  const q = useQuery<Reservation[]>({
    queryKey: ["reservations", "admin", search, status],
    queryFn: async () =>
      (await api.get("/reservations", { params: { search, status } })).data,
  });
  const m = useWrite();
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Toutes les réservations</h1>
      <div className="grid sm:grid-cols-2 gap-3">
        <input
          className={field}
          placeholder="Salle, utilisateur, motif"
          aria-label="Recherche"
          value={search}
          onChange={(e) => S(e.target.value)}
        />
        <select
          className={field}
          aria-label="Statut"
          value={status}
          onChange={(e) => T(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="CONFIRMED">Confirmées</option>
          <option value="CANCELLED">Annulées</option>
        </select>
      </div>
      <Feedback query={q} />
      <Result mutation={m} />
      {edit && (
        <ReservationEditor key={edit.id} item={edit} close={() => E(null)} />
      )}
      {q.data?.length === 0 && <p>Aucune réservation.</p>}
      {q.data?.map((r) => (
        <article
          key={r.id}
          className="bg-white border rounded-xl p-4 space-y-2"
        >
          <h2 className="font-bold">
            {r.roomName} — {r.userName}
          </h2>
          <p>
            {new Date(r.startTime).toLocaleString("fr-FR")} –{" "}
            {new Date(r.endTime).toLocaleString("fr-FR")}
          </p>
          <p>
            {r.status === "CONFIRMED" ? "Confirmée" : "Annulée"} ·{" "}
            {r.purpose || "Sans motif"}
          </p>
          {r.status === "CONFIRMED" && (
            <div className="flex gap-3">
              <button className={action} onClick={() => E(r)}>
                Modifier
              </button>
              <button
                disabled={m.isPending}
                onClick={() => {
                  if (confirm("Annuler cette réservation ?"))
                    m.mutate({ path: `/reservations/${r.id}/cancel` });
                }}
              >
                Annuler
              </button>
            </div>
          )}
        </article>
      ))}
      <Link to="/calendar" className="underline">
        Voir le calendrier
      </Link>
    </section>
  );
}
