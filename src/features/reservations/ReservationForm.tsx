import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/client";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Toast } from "../../components/ui/Toast";

const reservationSchema = z
  .object({
    purpose: z.string().optional(),
    startTime: z.string().min(1, "L'heure de début est requise"),
    endTime: z.string().min(1, "L'heure de fin est requise"),
  })
  .refine(
    (data) =>
      new Date(data.endTime) > new Date(data.startTime) &&
      new Date(data.startTime) > new Date(),
    {
      message: "L'heure de fin doit être strictement après l'heure de début",
      path: ["endTime"],
    },
  );

type ReservationValues = z.infer<typeof reservationSchema>;

export function ReservationForm({
  roomId,
  roomName,
}: {
  roomId: string;
  roomName: string;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReservationValues>({
    resolver: zodResolver(reservationSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: ReservationValues) => {
      const start = new Date(data.startTime),
        end = new Date(data.endTime);
      const cursor = new Date(start);
      cursor.setHours(0, 0, 0, 0);
      while (cursor < end) {
        const date = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
        const { data: slots } = await apiClient.get(
          `/rooms/${roomId}/reservations`,
          { params: { date } },
        );
        if (
          slots.some(
            (r: { startTime: string; endTime: string }) =>
              new Date(r.startTime) < end && new Date(r.endTime) > start,
          )
        )
          throw new Error("Ce créneau est déjà occupé.");
        cursor.setDate(cursor.getDate() + 1);
      }
      return apiClient.post("/reservations", {
        ...data,
        roomId,
        startTime: new Date(data.startTime).toISOString(),
        endTime: new Date(data.endTime).toISOString(),
      });
    },
    onSuccess: () => {
      setToast({
        message: "Réservation confirmée avec succès !",
        type: "success",
      });
      queryClient.invalidateQueries();
      setTimeout(() => {
        navigate("/reservations");
      }, 2000);
    },
    onError: (error: any) => {
      const apiError =
        error.response?.data?.error?.message ||
        error.message ||
        "Une erreur est survenue lors de la réservation";
      setToast({ message: apiError, type: "error" });
    },
  });

  return (
    <div className="space-y-6">
      <p>Salle : {roomName}</p>
      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Date et Heure de début"
            id="startTime"
            type="datetime-local"
            {...register("startTime")}
            error={errors.startTime?.message}
          />
          <Input
            label="Date et Heure de fin"
            id="endTime"
            type="datetime-local"
            {...register("endTime")}
            error={errors.endTime?.message}
          />
        </div>

        <Input label="Motif" {...register("purpose")} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" type="button" onClick={() => navigate(-1)}>
            Annuler
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting || mutation.isPending}
            className="px-8"
          >
            Confirmer la réservation
          </Button>
        </div>
      </form>

      <Toast
        isVisible={!!toast}
        type={toast?.type || "info"}
        message={toast?.message || ""}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
