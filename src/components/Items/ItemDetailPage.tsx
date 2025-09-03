import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import { Item } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import { toast } from "sonner";
import { Save, ArrowLeft, Heart, Calendar, User, Package } from "lucide-react";

export function ItemDetailPage() {
  const { language } = useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useDecodeToken();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const { data: item, isLoading } = useQuery({
    queryKey: ["item", id],
    queryFn: () => api.get(`/item/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: object) => api.put(`/item/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["item", id] });
      setIsEditing(false);
      toast.success(t.itemUpdated);
    },
    onError: (error: unknown) => {
      console.error("Update error:", error);
      toast.error(t.updateError);
    },
  });

  const likeItemMutation = useMutation({
    mutationFn: () => api.post(`/item/${id}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["item", id] });
    },
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description || "",
      });
    }
  }, [item]);

  const translations = {
    en: {
      loading: "Loading item...",
      notFound: "Item not found",
      edit: "Edit",
      save: "Save Changes",
      cancel: "Cancel",
      delete: "Delete Item",
      name: "Name",
      description: "Description",
      likes: "likes",
      by: "Created by",
      created: "Created",
      updated: "Updated",
      inventory: "Inventory",
      backToInventory: "Back to Inventory",
      updating: "Updating...",
      itemUpdated: "Item updated successfully",
      updateError: "Error updating item",
      nameRequired: "Name is required",
    },
    es: {
      loading: "Cargando artículo...",
      notFound: "Artículo no encontrado",
      edit: "Editar",
      save: "Guardar Cambios",
      cancel: "Cancelar",
      delete: "Eliminar Artículo",
      name: "Nombre",
      description: "Descripción",
      likes: "me gusta",
      by: "Creado por",
      created: "Creado",
      updated: "Actualizado",
      inventory: "Inventario",
      backToInventory: "Volver al Inventario",
      updating: "Actualizando...",
      itemUpdated: "Artículo actualizado exitosamente",
      updateError: "Error al actualizar artículo",
      nameRequired: "El nombre es requerido",
    },
  };

  const t = translations[language.code];

  const canEdit =
    user && (user.sub === item?.createdBy || user.role === "Admin");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error(t.nameRequired);
      return;
    }

    // Create the request structure that matches the backend's UpdateItemRequest
    const updateRequest = {
      item: {
        id: parseInt(id!),
        name: formData.name,
        description: formData.description,
        inventoryId: item.inventoryId,
        createdBy: item.createdBy,
      },
      customFieldValues: [], // Empty array for now since this page doesn't handle custom fields
    };

    console.log("Sending update request:", updateRequest);
    updateMutation.mutate(updateRequest);
  };

  const handleLike = () => {
    likeItemMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">{t.notFound}</h1>
        <Button onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/inventories/${item.inventoryId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t.backToInventory}
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{item.name}</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleLike}
            className="flex items-center gap-2"
          >
            <Heart
              className={`h-4 w-4 ${item.isLiked ? "fill-red-500 text-red-500" : ""}`}
            />
            <span>
              {item.likes || 0} {t.likes}
            </span>
          </Button>

          {canEdit && !isEditing && (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              {t.edit}
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Item Details */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                {isEditing ? `${t.edit} ${item.name}` : item.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t.name} *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">{t.description}</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={updateMutation.isPending}>
                      <Save className="h-4 w-4 mr-2" />
                      {updateMutation.isPending ? t.updating : t.save}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({
                          name: item.name,
                          description: item.description || "",
                        });
                      }}
                    >
                      {t.cancel}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                    <p className="text-muted-foreground">
                      {item.description || "No description provided"}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Item Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Item Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t.by}:</span>
                <span>{item.createdByUser?.name || "Unknown"}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t.created}:</span>
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t.updated}:</span>
                <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t.inventory}:</span>
                <Link
                  to={`/inventories/${item.inventoryId}`}
                  className="text-primary hover:underline"
                >
                  {item.inventory?.title || "Unknown Inventory"}
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag: { id: number; name: string }) => (
                    <Link
                      key={tag.id}
                      to={`/search?tag=${encodeURIComponent(tag.name)}`}
                      className="inline-flex items-center px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
