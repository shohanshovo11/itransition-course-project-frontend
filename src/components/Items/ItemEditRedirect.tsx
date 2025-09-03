import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Package } from "lucide-react";

export function ItemEditRedirect() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: item,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["item", id],
    queryFn: () => api.get(`/item/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  useEffect(() => {
    if (item) {
      // Redirect to the proper edit route with inventory context
      navigate(`/inventories/${item.inventoryId}/items/${item.id}/edit`, {
        replace: true,
      });
    }
  }, [item, navigate]);

  useEffect(() => {
    if (error) {
      // If item not found or error, redirect to home
      navigate("/", { replace: true });
    }
  }, [error, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading item...</p>
        </div>
      </div>
    );
  }

  return null;
}
