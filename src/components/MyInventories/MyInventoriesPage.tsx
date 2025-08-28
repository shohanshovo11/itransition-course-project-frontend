import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";

export function MyInventoriesPage() {
  const { language } = useApp();
  const user = useDecodeToken();
  const [searchOwned, setSearchOwned] = useState("");
  const [searchAccess, setSearchAccess] = useState("");

  const { data: ownedInventories = [], isLoading: loadingOwned } = useQuery({
    queryKey: ["owned-inventories", searchOwned],
    queryFn: () =>
      api
        .get("/inventories/owned", {
          params: { search: searchOwned },
        })
        .then((res) => res.data),
    enabled: !!user,
  });

  const { data: accessInventories = [], isLoading: loadingAccess } = useQuery({
    queryKey: ["access-inventories", searchAccess],
    queryFn: () =>
      api
        .get("/inventories/access", {
          params: { search: searchAccess },
        })
        .then((res) => res.data),
    enabled: !!user,
  });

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
  }) => (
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

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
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
                  colSpan={showActions ? 7 : 6}
                  className="text-center py-8"
                >
                  <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
                  <p className="text-muted-foreground">{t.loading}</p>
                </TableCell>
              </TableRow>
            ) : inventories.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showActions ? 7 : 6}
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
                    <Badge variant="outline">{inventory.category.name}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Package className="h-4 w-4" />
                      <span>{inventory.itemCount || 0}</span>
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (
                              confirm(
                                `Are you sure you want to delete "${inventory.title}"?`
                              )
                            ) {
                              // Handle delete
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {t.delete}
                        </Button>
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
