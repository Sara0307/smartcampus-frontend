import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../../api/client";
import type { Room } from "../../api/types";
import { Button } from "../../components/ui/Button";
import { Card, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";
import { Skeleton } from "../../components/ui/Skeleton";
import { Search, Users, MapPin, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface RoomsListProps {
  onSelectRoom: (id: string) => void;
  onEdit?: (room: Room) => void;
}

export function RoomsList({ onSelectRoom, onEdit }: RoomsListProps) {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");
  const [minCapacity, setMinCapacity] = useState("");

  const {
    data: rooms,
    isLoading,
    error,
  } = useQuery<Room[]>({
    queryKey: ["rooms", search, filterStatus, filterType, minCapacity],
    queryFn: async () => {
      const response = await apiClient.get("/rooms", {
        params: {
          search,
          status: filterStatus === "ALL" ? undefined : filterStatus,
        },
      });
      return response.data;
    },
  });

  // Client-side filtering for capacity and type (as API doesn't support them yet)
  const filteredRooms = rooms?.filter((room) => {
    const matchesType = filterType === "ALL" || room.type === filterType;
    const matchesCapacity =
      !minCapacity || room.capacity >= parseInt(minCapacity);
    return (
      matchesType &&
      matchesCapacity &&
      room.location.toLowerCase().includes(location.toLowerCase())
    );
  });

  if (error)
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className="p-4 bg-red-100 text-red-600 rounded-full">
          <Tag className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          Erreur de chargement
        </h3>
        <p className="text-slate-500 max-w-xs">
          Une erreur est survenue lors de la récupération des salles.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </div>
    );

  return (
    <div className="space-y-8">
      {/* Filters Section */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  className="pl-10"
                  placeholder="Rechercher une salle..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">
                Statut
              </label>
              <select
                className="h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">Tous</option>
                <option value="ACTIVE">Actives</option>
                <option value="INACTIVE">Inactives</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Type</label>
              <select
                className="h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">Tous</option>
                <option value="AMPHITHEATRE">Amphithéâtre</option>
                <option value="CLASSROOM">Salle de cours</option>
                <option value="LAB">Laboratoire</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <Input
              placeholder="Emplacement"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <div className="flex items-center gap-2 w-full max-w-[200px]">
              <Users className="h-4 w-4 text-slate-400" />
              <Input
                type="number"
                placeholder="Capacité min"
                value={minCapacity}
                onChange={(e) => setMinCapacity(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms?.map((room) => (
              <Card
                key={room.id}
                className="group hover:shadow-md transition-all duration-200 border-slate-200"
              >
                <CardContent className="p-0">
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-xl text-slate-900 group-hover:text-primary transition-colors">
                        {room.name}
                      </h3>
                      <Badge
                        variant={room.status === "ACTIVE" ? "success" : "error"}
                      >
                        {room.status === "ACTIVE" ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" />
                        {room.location}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users className="h-4 w-4" />
                        Capacité: {room.capacity} personnes
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Tag className="h-4 w-4" />
                        {room.type === "AMPHITHEATRE"
                          ? "Amphithéâtre"
                          : room.type === "CLASSROOM"
                            ? "Salle de cours"
                            : "Laboratoire"}
                      </div>
                    </div>

                    {onEdit && (
                      <Button variant="outline" onClick={() => onEdit(room)}>
                        Modifier / statut
                      </Button>
                    )}
                    <div className="pt-4 flex gap-2">
                      <Button
                        variant="primary"
                        className="flex-1"
                        onClick={() => navigate(`/rooms/${room.id}/book`)}
                        disabled={room.status === "INACTIVE"}
                        title={
                          room.status === "INACTIVE"
                            ? "Cette salle est actuellement inactive"
                            : ""
                        }
                      >
                        Réserver
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => onSelectRoom(room.id)}
                      >
                        Détails
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRooms?.length === 0 && (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 bg-white rounded-xl border border-dashed border-slate-300">
              <div className="p-4 bg-slate-100 text-slate-400 rounded-full">
                <Search className="h-12 w-12" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">
                  Aucune salle trouvée
                </h3>
                <p className="text-slate-500">
                  Essayez de modifier vos filtres de recherche.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setFilterStatus("ALL");
                  setFilterType("ALL");
                  setMinCapacity("");
                  setLocation("");
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
