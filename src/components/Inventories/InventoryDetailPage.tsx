import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";
import { Item } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import { toast } from "sonner";
import {
  Edit,
  Settings,
  Plus,
  Eye,
  Heart,
  MessageSquare,
  BarChart3,
  Share2,
  Calendar,
  User,
  Tag,
  Package,
} from "lucide-react";

export function InventoryDetailPage() {
  const { language } = useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useDecodeToken();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("items");

  const { data: inventory, isLoading } = useQuery({
    queryKey: ["inventory", id],
    queryFn: () => api.get(`/inventory/${id}`).then((res) => res.data),
    enabled: !!id,
  });
  console.log(inventory, "shovoh");
  const { data: items = [] } = useQuery({
    queryKey: ["inventory-items", id],
    queryFn: () => api.get(`/item/inventory/${id}`).then((res) => res.data),
    enabled: !!id,
  });

  // TODO: Add discussions and stats endpoints in backend
  // const { data: discussions = [] } = useQuery({
  //   queryKey: ["inventory-discussions", id],
  //   queryFn: () =>
  //     api.get(`/inventory/${id}/discussions`).then((res) => res.data),
  //   enabled: !!id,
  // });

  // const { data: stats } = useQuery({
  //   queryKey: ["inventory-stats", id],
  //   queryFn: () => api.get(`/inventory/${id}/stats`).then((res) => res.data),
  //   enabled: !!id,
  // });

  // Temporary placeholders until backend endpoints are implemented
  const discussions: unknown[] = [];
  const stats: unknown = null;

  const likeItemMutation = useMutation({
    mutationFn: (itemId: number) => api.post(`/items/${itemId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory-items", id] });
    },
  });

  const deleteInventoryMutation = useMutation({
    mutationFn: () => api.delete(`/inventory/${id}`),
    onSuccess: () => {
      toast.success(t.deleted);
      navigate("/my-inventories");
    },
    onError: () => {
      toast.error(t.deleteError);
    },
  });

  const translations = {
    en: {
      loading: "Loading inventory...",
      notFound: "Inventory not found",
      items: "Items",
      discussion: "Discussion",
      settings: "Settings",
      stats: "Statistics",
      edit: "Edit Inventory",
      share: "Share",
      delete: "Delete",
      addItem: "Add Item",
      noItems: "No items in this inventory",
      addFirst: "Be the first to add an item",
      by: "by",
      created: "Created",
      public: "Public",
      private: "Private",
      likes: "likes",
      view: "View",
      editItem: "Edit",
      deleteItem: "Delete",
      totalItems: "Total Items",
      avgNumeric: "Average Values",
      mostUsed: "Most Used Values",
      recentActivity: "Recent Activity",
      deleted: "Inventory deleted successfully",
      deleteError: "Error deleting inventory",
      confirmDelete:
        "Are you sure you want to delete this inventory? This action cannot be undone.",
      noDescription: "No description provided",
      itemName: "Item Name",
      itemDescription: "Description",
      createdAt: "Created",
      actions: "Actions",
    },
    es: {
      loading: "Cargando inventario...",
      notFound: "Inventario no encontrado",
      items: "Artículos",
      discussion: "Discusión",
      settings: "Configuración",
      stats: "Estadísticas",
      edit: "Editar Inventario",
      share: "Compartir",
      delete: "Eliminar",
      addItem: "Agregar Artículo",
      noItems: "No hay artículos en este inventario",
      addFirst: "Sé el primero en agregar un artículo",
      by: "por",
      created: "Creado",
      public: "Público",
      private: "Privado",
      likes: "me gusta",
      view: "Ver",
      editItem: "Editar",
      deleteItem: "Eliminar",
      totalItems: "Total de Artículos",
      avgNumeric: "Valores Promedio",
      mostUsed: "Valores Más Usados",
      recentActivity: "Actividad Reciente",
      deleted: "Inventario eliminado exitosamente",
      deleteError: "Error al eliminar inventario",
      confirmDelete:
        "¿Estás seguro de que quieres eliminar este inventario? Esta acción no se puede deshacer.",
      noDescription: "Sin descripción",
      itemName: "Nombre del Artículo",
      itemDescription: "Descripción",
      createdAt: "Creado",
      actions: "Acciones",
    },
  };

  const t = translations[language.code];

  const isOwner = user && inventory && user.sub === inventory.createdBy;
  const isAdmin = user?.role === "Admin";
  const canEdit = isOwner || isAdmin;

  const handleDeleteInventory = () => {
    if (confirm(t.confirmDelete)) {
      deleteInventoryMutation.mutate();
    }
  };

  const handleLikeItem = (itemId: number) => {
    likeItemMutation.mutate(itemId);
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

  if (!inventory) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">{t.notFound}</h1>
        <Link to="/inventories">
          <Button>Back to Inventories</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-3xl font-bold">{inventory.title}</h1>
            <Badge variant={inventory.isPublic ? "default" : "secondary"}>
              {inventory.isPublic ? t.public : t.private}
            </Badge>
            <Badge variant="outline">{inventory.category.name}</Badge>
          </div>

          {inventory.description && (
            <p className="text-muted-foreground mb-4">
              {inventory.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>
                {t.by} {inventory.createdByUser?.name || "Unknown"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>
                {t.created} {new Date(inventory.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span>
                {items.length} {t.items}
              </span>
            </div>
          </div>

          {inventory.tags && inventory.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {inventory.tags.map((tag: { id: number; name: string }) => (
                <Link
                  key={tag.id}
                  to={`/search?tag=${encodeURIComponent(tag.name)}`}
                >
                  <Badge
                    variant="outline"
                    className="hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Tag className="h-3 w-3 mr-1" />
                    {tag.name}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          {inventory.image && (
            <div className="mb-6">
              <img
                src={inventory.image}
                alt={inventory.title}
                className="max-w-md h-48 object-cover rounded-lg"
              />
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 mr-2" />
            {t.share}
          </Button>
          {canEdit && (
            <>
              <Link to={`/inventories/${id}/edit`}>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  {t.edit}
                </Button>
              </Link>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteInventory}
                disabled={deleteInventoryMutation.isPending}
              >
                {t.delete}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="items" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            {t.items}
            <Badge variant="secondary" className="ml-1">
              {items.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="discussion" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            {t.discussion}
          </TabsTrigger>
          {canEdit && (
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              {t.settings}
            </TabsTrigger>
          )}
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            {t.stats}
          </TabsTrigger>
        </TabsList>

        {/* Items Tab */}
        <TabsContent value="items">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {t.items}
              </CardTitle>
              {(canEdit || inventory.isPublic || user) && (
                <Link to={`/inventories/${id}/items/create`}>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    {t.addItem}
                  </Button>
                </Link>
              )}
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">{t.noItems}</h3>
                  <p className="text-muted-foreground">{t.addFirst}</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t.itemName}</TableHead>
                        <TableHead>{t.itemDescription}</TableHead>
                        <TableHead>{t.createdAt}</TableHead>
                        <TableHead>Likes</TableHead>
                        <TableHead>{t.actions}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item: Item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">
                            <Link
                              to={`/items/${item.id}`}
                              className="hover:text-primary transition-colors"
                            >
                              {item.name}
                            </Link>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="truncate" title={item.description}>
                              {item.description || t.noDescription}
                            </div>
                          </TableCell>
                          <TableCell>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleLikeItem(item.id)}
                              className="flex items-center gap-1"
                            >
                              <Heart
                                className={`h-4 w-4 ${item.isLiked ? "fill-red-500 text-red-500" : ""}`}
                              />
                              <span>{item.likes || 0}</span>
                            </Button>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Link to={`/items/${item.id}`}>
                                <Button variant="outline" size="sm">
                                  <Eye className="h-4 w-4 mr-1" />
                                  {t.view}
                                </Button>
                              </Link>
                              {(canEdit || user?.sub === item.createdBy) && (
                                <Link to={`/items/${item.id}/edit`}>
                                  <Button variant="outline" size="sm">
                                    <Edit className="h-4 w-4 mr-1" />
                                    {t.editItem}
                                  </Button>
                                </Link>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Discussion Tab */}
        <TabsContent value="discussion">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                {t.discussion}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                Discussion feature coming soon...
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        {canEdit && (
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  {t.settings}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Settings management coming soon...
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Stats Tab */}
        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                {t.stats}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold text-lg">{items.length}</h3>
                  <p className="text-muted-foreground">{t.totalItems}</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold text-lg">
                    {inventory.tags?.length || 0}
                  </h3>
                  <p className="text-muted-foreground">Tags</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h3 className="font-semibold text-lg">
                    {new Date(inventory.createdAt).toLocaleDateString()}
                  </h3>
                  <p className="text-muted-foreground">{t.created}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
