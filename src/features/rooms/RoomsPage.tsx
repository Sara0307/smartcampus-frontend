import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RoomsList } from "./RoomsList";
import { AdminRoomForm } from "./AdminRoomForm";
import type { Room } from "../../api/types";
import { useAuth } from "../auth/AuthContext";

export function RoomsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedRoomForEdit, setSelectedRoomForEdit] = useState<Room | null>(
    null,
  );
  const [isAdminAdding, setIsAdminAdding] = useState(false);

  const handleSelectRoom = (id: string) => {
    navigate(`/rooms/${id}`);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Salles</h1>
        {user?.role === "ADMIN" && (
          <button
            onClick={() => setIsAdminAdding(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors shadow-sm"
          >
            + Ajouter une salle
          </button>
        )}
      </div>

      {isAdminAdding && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 relative">
            <button
              onClick={() => setIsAdminAdding(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl"
            >
              ✕
            </button>
            <AdminRoomForm onSuccess={() => setIsAdminAdding(false)} />
          </div>
        </div>
      )}

      {selectedRoomForEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 relative">
            <button
              onClick={() => setSelectedRoomForEdit(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl"
            >
              ✕
            </button>
            <AdminRoomForm
              initialData={selectedRoomForEdit}
              onSuccess={() => setSelectedRoomForEdit(null)}
            />
          </div>
        </div>
      )}

      <RoomsList
        onSelectRoom={handleSelectRoom}
        onEdit={user?.role === "ADMIN" ? setSelectedRoomForEdit : undefined}
      />
    </div>
  );
}
