import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/axios";
import { Inventory } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Users,
  Calendar,
  Globe,
  Lock,
} from "lucide-react";

export function MyInventoriesPage() {
  const { language } = useApp();
  const user = useDecodeToken();
  const queryClient = useQueryClient();
  const [searchOwned, setSearchOwned] = useState("");
  const [searchAccess, setSearchAccess] = useState("");
  const [selectedInventories, setSelectedInventories] = useState<number[]>([]);

  // Bulk action mutations
  const bulkDeleteMutation = useMutation({
    mutationFn: (inventoryIds: number[]) =>
      api.delete("/inventory/bulk", { data: inventoryIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owned-inventories"] });
      setSelectedInventories([]);
    },
  });

  const bulkVisibilityMutation = useMutation({
    mutationFn: ({
      inventoryIds,
      isPublic,
    }: {
      inventoryIds: number[];
      isPublic: boolean;
    }) => api.put("/inventory/bulk/visibility", { inventoryIds, isPublic }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owned-inventories"] });
      setSelectedInventories([]);
    },
  });

  const bulkCategoryMutation = useMutation({
    mutationFn: ({
      inventoryIds,
      category,
    }: {
      inventoryIds: number[];
      category: number;
    }) => api.put("/inventory/bulk/category", { inventoryIds, category }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owned-inventories"] });
      setSelectedInventories([]);
    },
  });

  const { data: ownedInventories = [], isLoading: loadingOwned } = useQuery({
    queryKey: ["owned-inventories", searchOwned],
    queryFn: () =>
      api
        .get("/inventory/owned", {
          params: { search: searchOwned },
        })
        .then((res) => res.data),
    enabled: !!user,
  });

  const { data: accessInventories = [], isLoading: loadingAccess } = useQuery({
    queryKey: ["access-inventories", searchAccess],
    queryFn: () =>
      api
        .get("/inventory/access", {
          params: { search: searchAccess },
        })
        .then((res) => res.data),
    enabled: !!user,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories").then((res) => res.data),
  });

  // Helper function to get category name
  const getCategoryName = (categoryId: number) => {
    const category = categories.find(
      (cat: { id: number; name: string }) => cat.id === categoryId
    );
    return category ? category.name : "Unknown";
  };

  // Selection handlers
  const handleSelectInventory = (inventoryId: number) => {
    setSelectedInventories((prev) =>
      prev.includes(inventoryId)
        ? prev.filter((id) => id !== inventoryId)
        : [...prev, inventoryId]
    );
  };

  const handleSelectAll = (inventories: Inventory[]) => {
    const allIds = inventories.map((inv) => inv.id);
    setSelectedInventories((prev) =>
      prev.length === allIds.length ? [] : allIds
    );
  };

  // Bulk action handlers
  const handleBulkDelete = () => {
    if (selectedInventories.length === 0) return;

    const confirmed = confirm(
      `Are you sure you want to delete ${selectedInventories.length} inventories?`
    );
    if (confirmed) {
      bulkDeleteMutation.mutate(selectedInventories);
    }
  };

  const handleBulkVisibility = (isPublic: boolean) => {
    if (selectedInventories.length === 0) return;

    bulkVisibilityMutation.mutate({
      inventoryIds: selectedInventories,
      isPublic,
    });
  };

  const handleBulkCategory = (categoryId: number) => {
    if (selectedInventories.length === 0) return;

    bulkCategoryMutation.mutate({
      inventoryIds: selectedInventories,
      category: categoryId,
    });
  };

  const translations = {
    en: {
      title: "My Inventories",
      ownedTab: "Owned",
      accessTab: "Write Access",
      searchOwned: "Search owned inventories...",
      searchAccess: "Search accessible inventories...",
      create: "Create New Inventory",
      name: "Name",
      description: "Description",
      category: "Category",
      items: "Items",
      created: "Created",
      actions: "Actions",
      edit: "Edit",
      delete: "Delete",
      view: "View",
      noOwned: "No owned inventories found",
      noAccess: "No accessible inventories found",
      createFirst: "Create your first inventory to get started",
      loading: "Loading inventories...",
      public: "Public",
      private: "Private",
      selected: "selected",
      changeCategory: "Change Category",
      makePublic: "Make Public",
      makePrivate: "Make Private",
      deleteSelected: "Delete Selected",
    },
    es: {
      title: "Mis Inventarios",
      ownedTab: "Propios",
      accessTab: "Con Acceso",
      searchOwned: "Buscar inventarios propios...",
      searchAccess: "Buscar inventarios accesibles...",
      create: "Crear Nuevo Inventario",
      name: "Nombre",
      description: "Descripción",
      category: "Categoría",
      items: "Artículos",
      created: "Creado",
      actions: "Acciones",
      edit: "Editar",
      delete: "Eliminar",
      view: "Ver",
      noOwned: "No se encontraron inventarios propios",
      noAccess: "No se encontraron inventarios accesibles",
      createFirst: "Crea tu primer inventario para comenzar",
      loading: "Cargando inventarios...",
      public: "Público",
      private: "Privado",
      selected: "seleccionados",
      changeCategory: "Cambiar Categoría",
      makePublic: "Hacer Público",
      makePrivate: "Hacer Privado",
      deleteSelected: "Eliminar Seleccionados",
    },
  };

  const t = translations[language.code];

  const InventoryTable = ({
    inventories,
    isLoading,
    searchValue,
    onSearch,
    showActions = true,
  }: {
    inventories: Inventory[];
    isLoading: boolean;
    searchValue: string;
    onSearch: (value: string) => void;
    showActions?: boolean;
  }) => {
    const isAllSelected =
      inventories.length > 0 &&
      selectedInventories.length === inventories.length;

    return (
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={showActions ? t.searchOwned : t.searchAccess}
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Bulk Actions Bar */}
        {showActions && selectedInventories.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm font-medium">
              {selectedInventories.length} {t.selected}
            </span>
            <div className="flex gap-2">
              <Select
                onValueChange={(value) => handleBulkCategory(parseInt(value))}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t.changeCategory} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat: { id: number; name: string }) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkVisibility(true)}
              >
                <Globe className="h-4 w-4 mr-2" />
                {t.makePublic}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkVisibility(false)}
              >
                <Lock className="h-4 w-4 mr-2" />
                {t.makePrivate}
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
                disabled={bulkDeleteMutation.isPending}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t.deleteSelected}
              </Button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                {showActions && (
                  <TableHead className="w-12">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={() => handleSelectAll(inventories)}
                    />
                  </TableHead>
                )}
                <TableHead>{t.name}</TableHead>
                <TableHead>{t.description}</TableHead>
                <TableHead>{t.category}</TableHead>
                <TableHead>{t.items}</TableHead>
                <TableHead>{t.created}</TableHead>
                <TableHead>Status</TableHead>
                {showActions && <TableHead>{t.actions}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={showActions ? 8 : 6}
                    className="text-center py-8"
                  >
                    <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
                    <p className="text-muted-foreground">{t.loading}</p>
                  </TableCell>
                </TableRow>
              ) : inventories.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={showActions ? 8 : 6}
                    className="text-center py-8"
                  >
                    <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {showActions ? t.noOwned : t.noAccess}
                    </p>
                    {showActions && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {t.createFirst}
                      </p>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                inventories.map((inventory) => (
                  <TableRow key={inventory.id}>
                    {showActions && (
                      <TableCell>
                        <Checkbox
                          checked={selectedInventories.includes(inventory.id)}
                          onCheckedChange={() =>
                            handleSelectInventory(inventory.id)
                          }
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <Link
                        to={`/inventories/${inventory.id}`}
                        className="font-medium hover:text-primary transition-colors"
                      >
                        {inventory.title}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="truncate" title={inventory.description}>
                        {inventory.description || "-"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {typeof inventory.category === "number"
                          ? getCategoryName(inventory.category)
                          : inventory.category.name}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Package className="h-4 w-4" />
                        <span>{inventory.items?.length || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(inventory.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={inventory.isPublic ? "default" : "secondary"}
                      >
                        {inventory.isPublic ? t.public : t.private}
                      </Badge>
                    </TableCell>
                    {showActions && (
                      <TableCell>
                        <div className="flex gap-1">
                          <Link to={`/inventories/${inventory.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              {t.view}
                            </Button>
                          </Link>
                          <Link to={`/inventories/${inventory.id}/edit`}>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4 mr-1" />
                              {t.edit}
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t.title}</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name || "User"}
          </p>
        </div>
        <Link to="/create-inventory">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {t.create}
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="owned" className="space-y-4">
        <TabsList>
          <TabsTrigger value="owned" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            {t.ownedTab}
            <Badge variant="secondary" className="ml-1">
              {ownedInventories.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="access" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            {t.accessTab}
            <Badge variant="secondary" className="ml-1">
              {accessInventories.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="owned">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {t.ownedTab}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InventoryTable
                inventories={ownedInventories}
                isLoading={loadingOwned}
                searchValue={searchOwned}
                onSearch={setSearchOwned}
                showActions={true}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {t.accessTab}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InventoryTable
                inventories={accessInventories}
                isLoading={loadingAccess}
                searchValue={searchAccess}
                onSearch={setSearchAccess}
                showActions={false}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
