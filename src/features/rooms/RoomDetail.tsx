import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../../api/client";
import type { Room, RoomReservation } from "../../api/types";

export function RoomDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const slots = useQuery<RoomReservation[]>({
    queryKey: ["room-slots", id, date],
    queryFn: async () =>
      (await apiClient.get(`/rooms/${id}/reservations`, { params: { date } }))
        .data,
    enabled: !!id && !!date,
  });

  const {
    data: room,
    isLoading,
    error,
  } = useQuery<Room>({
    queryKey: ["room", id],
    queryFn: async () => {
      const response = await apiClient.get(`/rooms/${id}`);
      return response.data;
    },
  });

  if (isLoading) return <div className="p-8 text-center">Chargement...</div>;
  if (error || !room)
    return (
      <div className="p-8 text-center text-red-500">Salle introuvable.</div>
    );

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-600 hover:underline flex items-center gap-2"
      >
        ← Retour
      </button>
      <div className="bg-white shadow-lg rounded-xl p-6 border">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">{room.name}</h1>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${room.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {room.status === "ACTIVE" ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">
              Localisation
            </p>
            <p className="text-lg">{room.location}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">
              Capacité
            </p>
            <p className="text-lg">{room.capacity} personnes</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 uppercase font-semibold">
              Type
            </p>
            <p className="text-lg">{room.type}</p>
          </div>
        </div>

        <div className="border-t pt-6 space-y-3">
          <h2 className="font-bold">Créneaux occupés</h2>
          <input
            aria-label="Date de disponibilité"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border rounded p-2"
          />
          {slots.isLoading && <p>Chargement…</p>}
          {slots.isError && <p role="alert">Disponibilité indisponible.</p>}
          {slots.data?.length === 0 && <p>Aucun créneau occupé enregistré.</p>}
          {slots.data?.map((r) => (
            <p key={r.id}>
              {new Date(r.startTime).toLocaleString("fr-FR")} –{" "}
              {new Date(r.endTime).toLocaleString("fr-FR")}
            </p>
          ))}
          <button
            disabled={room.status !== "ACTIVE"}
            className="bg-primary text-white rounded p-2 disabled:opacity-50"
            onClick={() => navigate(`/rooms/${id}/book`)}
          >
            Réserver
          </button>
        </div>
        <div className="border-t pt-6">
          <p className="text-sm text-gray-500 uppercase font-semibold mb-2">
            Description
          </p>
          <p className="text-gray-700">
            {room.description || "Aucune description disponible."}
          </p>
        </div>
      </div>
    </div>
  );
}
