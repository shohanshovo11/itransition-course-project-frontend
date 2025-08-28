import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";
import { useApp } from "@/hooks/useApp";
import { User } from "@/types/Inventory";
import { toast } from "sonner";
import {
  Users,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";

export function AdminPage() {
  const { language } = useApp();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users", searchQuery],
    queryFn: () =>
      api
        .get("/admin/users", {
          params: { search: searchQuery },
        })
        .then((res) => res.data),
  });

  const blockUsersMutation = useMutation({
    mutationFn: (userIds: string[]) =>
      api.post("/admin/users/block", { userIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setSelectedUsers([]);
      toast.success(t.usersBlocked);
    },
    onError: () => {
      toast.error(t.errorBlocking);
    },
  });

  const unblockUsersMutation = useMutation({
    mutationFn: (userIds: string[]) =>
      api.post("/admin/users/unblock", { userIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setSelectedUsers([]);
      toast.success(t.usersUnblocked);
    },
    onError: () => {
      toast.error(t.errorUnblocking);
    },
  });

  const deleteUsersMutation = useMutation({
    mutationFn: (userIds: string[]) =>
      api.delete("/admin/users", { data: { userIds } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setSelectedUsers([]);
      toast.success(t.usersDeleted);
    },
    onError: () => {
      toast.error(t.errorDeleting);
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: ({ userId, isAdmin }: { userId: string; isAdmin: boolean }) =>
      api.post(`/admin/users/${userId}/admin`, { isAdmin }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(t.adminStatusUpdated);
    },
    onError: () => {
      toast.error(t.errorUpdatingAdmin);
    },
  });

  const translations = {
    en: {
      title: "User Management",
      subtitle: "Manage user accounts and permissions",
      search: "Search users...",
      selectAll: "Select All",
      block: "Block Selected",
      unblock: "Unblock Selected",
      delete: "Delete Selected",
      name: "Name",
      email: "Email",
      status: "Status",
      role: "Role",
      lastLogin: "Last Login",
      actions: "Actions",
      active: "Active",
      blocked: "Blocked",
      admin: "Admin",
      user: "User",
      makeAdmin: "Make Admin",
      removeAdmin: "Remove Admin",
      blockUser: "Block",
      unblockUser: "Unblock",
      deleteUser: "Delete",
      usersBlocked: "Users blocked successfully",
      usersUnblocked: "Users unblocked successfully",
      usersDeleted: "Users deleted successfully",
      adminStatusUpdated: "Admin status updated successfully",
      errorBlocking: "Error blocking users",
      errorUnblocking: "Error unblocking users",
      errorDeleting: "Error deleting users",
      errorUpdatingAdmin: "Error updating admin status",
      noUsers: "No users found",
      loading: "Loading users...",
      selectedCount: "selected",
    },
    es: {
      title: "Gestión de Usuarios",
      subtitle: "Administrar cuentas de usuario y permisos",
      search: "Buscar usuarios...",
      selectAll: "Seleccionar Todo",
      block: "Bloquear Seleccionados",
      unblock: "Desbloquear Seleccionados",
      delete: "Eliminar Seleccionados",
      name: "Nombre",
      email: "Email",
      status: "Estado",
      role: "Rol",
      lastLogin: "Último Acceso",
      actions: "Acciones",
      active: "Activo",
      blocked: "Bloqueado",
      admin: "Administrador",
      user: "Usuario",
      makeAdmin: "Hacer Admin",
      removeAdmin: "Quitar Admin",
      blockUser: "Bloquear",
      unblockUser: "Desbloquear",
      deleteUser: "Eliminar",
      usersBlocked: "Usuarios bloqueados exitosamente",
      usersUnblocked: "Usuarios desbloqueados exitosamente",
      usersDeleted: "Usuarios eliminados exitosamente",
      adminStatusUpdated: "Estado de administrador actualizado exitosamente",
      errorBlocking: "Error al bloquear usuarios",
      errorUnblocking: "Error al desbloquear usuarios",
      errorDeleting: "Error al eliminar usuarios",
      errorUpdatingAdmin: "Error al actualizar estado de administrador",
      noUsers: "No se encontraron usuarios",
      loading: "Cargando usuarios...",
      selectedCount: "seleccionados",
    },
  };

  const t = translations[language.code];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(users.map((user: User) => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter((id) => id !== userId));
    }
  };

  const handleBlockUsers = () => {
    if (selectedUsers.length > 0) {
      blockUsersMutation.mutate(selectedUsers);
    }
  };

  const handleUnblockUsers = () => {
    if (selectedUsers.length > 0) {
      unblockUsersMutation.mutate(selectedUsers);
    }
  };

  const handleDeleteUsers = () => {
    if (selectedUsers.length > 0) {
      if (
        confirm(
          `Are you sure you want to delete ${selectedUsers.length} user(s)?`
        )
      ) {
        deleteUsersMutation.mutate(selectedUsers);
      }
    }
  };

  const handleToggleAdmin = (user: User) => {
    toggleAdminMutation.mutate({
      userId: user.id,
      isAdmin: !user.isAdmin,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">{t.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Search and Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t.title}
            {selectedUsers.length > 0 && (
              <Badge variant="secondary">
                {selectedUsers.length} {t.selectedCount}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBlockUsers}
                disabled={blockUsersMutation.isPending}
              >
                <UserX className="h-4 w-4 mr-2" />
                {t.block}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUnblockUsers}
                disabled={unblockUsersMutation.isPending}
              >
                <UserCheck className="h-4 w-4 mr-2" />
                {t.unblock}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteUsers}
                disabled={deleteUsersMutation.isPending}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t.delete}
              </Button>
            </div>
          )}

          {/* Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        selectedUsers.length === users.length &&
                        users.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>{t.name}</TableHead>
                  <TableHead>{t.email}</TableHead>
                  <TableHead>{t.status}</TableHead>
                  <TableHead>{t.role}</TableHead>
                  <TableHead>{t.lastLogin}</TableHead>
                  <TableHead>{t.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      {t.noUsers}
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user: User) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedUsers.includes(user.id)}
                          onCheckedChange={(checked) =>
                            handleSelectUser(user.id, !!checked)
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isBlocked ? "destructive" : "default"}
                        >
                          {user.isBlocked ? t.blocked : t.active}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.isAdmin ? "default" : "secondary"}>
                          {user.isAdmin ? t.admin : t.user}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.lastLoginAt
                          ? new Date(user.lastLoginAt).toLocaleDateString()
                          : "Never"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAdmin(user)}
                            disabled={toggleAdminMutation.isPending}
                          >
                            {user.isAdmin ? (
                              <>
                                <ShieldOff className="h-4 w-4 mr-1" />
                                {t.removeAdmin}
                              </>
                            ) : (
                              <>
                                <Shield className="h-4 w-4 mr-1" />
                                {t.makeAdmin}
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              user.isBlocked
                                ? unblockUsersMutation.mutate([user.id])
                                : blockUsersMutation.mutate([user.id])
                            }
                          >
                            {user.isBlocked ? (
                              <>
                                <UserCheck className="h-4 w-4 mr-1" />
                                {t.unblockUser}
                              </>
                            ) : (
                              <>
                                <UserX className="h-4 w-4 mr-1" />
                                {t.blockUser}
                              </>
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
