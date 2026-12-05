import { apiErrorMessage } from "../../lib/apiError";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/client";
import type { Room } from "../../api/types";

const roomSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  location: z.string().min(1, "La localisation est requise"),
  capacity: z.number().min(1, "La capacité doit être d'au moins 1"),
  type: z.string().min(1, "Le type est requis"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type RoomFormValues = z.infer<typeof roomSchema>;

interface AdminRoomFormProps {
  initialData?: Room;
  onSuccess: () => void;
}

export function AdminRoomForm({ initialData, onSuccess }: AdminRoomFormProps) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: initialData || { status: "ACTIVE" },
  });

  const mutation = useMutation({
    mutationFn: async (data: RoomFormValues) => {
      if (initialData) {
        return apiClient.put(`/rooms/${initialData.id}`, data);
      }
      return apiClient.post("/rooms", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room"] });
      reset();
      onSuccess();
    },
  });

  return (
    <form
      onSubmit={handleSubmit((data) => mutation.mutate(data))}
      className="space-y-4 p-4 border rounded-lg bg-gray-50"
    >
      <h3 className="text-lg font-bold mb-4">
        {initialData ? "Modifier la salle" : "Créer une salle"}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label htmlFor="room-name" className="block text-sm font-medium mb-1">
            Nom
          </label>
          <input
            id="room-name"
            {...register("name")}
            className={`w-full p-2 border rounded ${errors.name ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.name && (
            <p
              id="room-name-error"
              role="alert"
              className="text-red-500 text-xs mt-1"
            >
              {errors.name.message}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <label
            htmlFor="room-location"
            className="block text-sm font-medium mb-1"
          >
            Localisation
          </label>
          <input
            id="room-location"
            {...register("location")}
            className={`w-full p-2 border rounded ${errors.location ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.location && (
            <p
              id="room-location-error"
              role="alert"
              className="text-red-500 text-xs mt-1"
            >
              {errors.location.message}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <label
            htmlFor="room-capacity"
            className="block text-sm font-medium mb-1"
          >
            Capacité
          </label>
          <input
            id="room-capacity"
            {...register("capacity", { valueAsNumber: true })}
            type="number"
            className={`w-full p-2 border rounded ${errors.capacity ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.capacity && (
            <p
              id="room-capacity-error"
              role="alert"
              className="text-red-500 text-xs mt-1"
            >
              {errors.capacity.message}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <label htmlFor="room-type" className="block text-sm font-medium mb-1">
            Type
          </label>
          <input
            id="room-type"
            {...register("type")}
            className={`w-full p-2 border rounded ${errors.type ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.type && (
            <p
              id="room-type-error"
              role="alert"
              className="text-red-500 text-xs mt-1"
            >
              {errors.type.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col">
        <label htmlFor="room-status" className="block text-sm font-medium mb-1">
          Statut
        </label>
        <select
          id="room-status"
          {...register("status")}
          className="w-full p-2 border rounded"
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {mutation.isError && (
        <p role="alert">
          {apiErrorMessage(mutation.error, "Enregistrement impossible")}
        </p>
      )}
      <div className="flex gap-2 justify-end">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
        >
          {mutation.isPending ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
