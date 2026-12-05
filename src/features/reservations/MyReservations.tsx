import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/client";
import type { Reservation } from "../../api/types";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Card, CardContent } from "../../components/ui/Card";
import { Toast } from "../../components/ui/Toast";
import { Calendar, Clock, Trash2 } from "lucide-react";

import { ReservationEditor } from "../admin/Management";
export function MyReservations() {
  const [edit, setEdit] = useState<Reservation | null>(null);
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const {
    data: reservations,
    isLoading,
    error,
  } = useQuery<Reservation[]>({
    queryKey: ["reservations", "mine"],
    queryFn: async () => {
      const response = await apiClient.get("/reservations", {
        params: { mine: true },
      });
      return response.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.patch(`/reservations/${id}/cancel`);
    },
    onSuccess: () => {
      setToast({ message: "Réservation annulée avec succès", type: "success" });
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      const apiError =
        error.response?.data?.error?.message || "Erreur lors de l'annulation";
      setToast({ message: apiError, type: "error" });
    },
  });

  const handleCancel = (id: string) => {
    if (confirm("Voulez-vous vraiment annuler cette réservation ?")) {
      cancelMutation.mutate(id);
    }
  };

  if (isLoading)
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-6 border rounded-xl space-y-3">
            <div className="h-4 bg-slate-200 rounded w-1/3"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
            <div className="h-3 bg-slate-100 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );

  if (error)
    return (
      <div className="text-center p-12 space-y-4">
        <p className="text-red-500">
          Erreur lors du chargement des réservations.
        </p>
        <Button
          variant="outline"
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: ["reservations", "mine"],
            })
          }
        >
          Réessayer
        </Button>
      </div>
    );

  return (
    <div className="space-y-6">
      {edit && (
        <ReservationEditor
          key={edit.id}
          item={edit}
          close={() => setEdit(null)}
        />
      )}
      {reservations?.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 bg-white rounded-xl border border-dashed border-slate-300">
          <div className="p-4 bg-slate-100 text-slate-400 rounded-full">
            <Calendar className="h-12 w-12" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              Aucune réservation
            </h3>
            <p className="text-slate-500">
              Vous n'avez pas encore réservé de salle.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => (window.location.href = "/rooms")}
          >
            Réserver une salle maintenant
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reservations?.map((res) => (
            <Card
              key={res.id}
              className="hover:shadow-sm transition-all border-slate-200"
            >
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg text-slate-900">
                      {res.roomName}
                    </h3>
                    <Badge
                      variant={
                        res.status === "CONFIRMED" ? "success" : "default"
                      }
                    >
                      {res.status === "CONFIRMED" ? "Confirmée" : "Annulée"}
                    </Badge>
                  </div>
                  {res.status === "CONFIRMED" && (
                    <Button
                      variant="ghost"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2"
                      onClick={() => handleCancel(res.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  )}
                </div>

                {res.status === "CONFIRMED" && (
                  <Button variant="outline" onClick={() => setEdit(res)}>
                    Modifier
                  </Button>
                )}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>
                      {new Date(res.startTime).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>
                      {new Date(res.startTime).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      -{" "}
                      {new Date(res.endTime).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Toast
        isVisible={!!toast}
        type={toast?.type || "info"}
        message={toast?.message || ""}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
