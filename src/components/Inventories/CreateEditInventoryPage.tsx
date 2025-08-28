import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/axios";
import { Category, Tag } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import { toast } from "sonner";
import {
  Save,
  X,
  Package,
  Settings,
  Hash,
  Image as ImageIcon,
} from "lucide-react";

export function CreateEditInventoryPage() {
  const { language } = useApp();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const decodedToken = useDecodeToken();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    image: "",
    isPublic: true,
    tags: [] as string[],
  });

  const [tagInput, setTagInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { data: inventory } = useQuery({
    queryKey: ["inventory", id],
    queryFn: () => api.get(`/inventory/${id}`).then((res) => res.data),
    enabled: isEdit,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories").then((res) => res.data),
  });

  const { data: existingTags = [] } = useQuery({
    queryKey: ["tags"],
    queryFn: () => api.get("/tags").then((res) => res.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: object) => api.post("/inventory", data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      toast.success(t.created);
      navigate(`/inventories/${response.data.id}`);
    },
    onError: () => {
      toast.error(t.createError);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: object) => api.put(`/inventory/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory", id] });
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      toast.success(t.updated);
      navigate(`/inventories/${id}`);
    },
    onError: () => {
      toast.error(t.updateError);
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return api.post("/upload/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  });

  useEffect(() => {
    if (inventory) {
      setFormData({
        title: inventory.title,
        description: inventory.description || "",
        categoryId: inventory.category?.toString() || "", // Handle category as number
        image: inventory.image || "",
        isPublic: inventory.isPublic,
        tags: inventory.tags?.map((tag: Tag) => tag.name) || [],
      });
    }
  }, [inventory]);

  const translations = {
    en: {
      createTitle: "Create New Inventory",
      editTitle: "Edit Inventory",
      basicInfo: "Basic Information",
      title: "Title",
      titlePlaceholder: "Enter inventory title",
      description: "Description",
      descriptionPlaceholder: "Enter inventory description (supports Markdown)",
      category: "Category",
      selectCategory: "Select a category",
      image: "Image",
      uploadImage: "Upload Image",
      imageUrl: "Or enter image URL",
      imageUrlPlaceholder: "https://example.com/image.jpg",
      tags: "Tags",
      tagsPlaceholder: "Type and press Enter to add tags",
      settings: "Settings",
      public: "Public Inventory",
      publicDesc: "Anyone can add items to this inventory",
      private: "Private Inventory",
      privateDesc: "Only selected users can add items",
      save: "Save Inventory",
      cancel: "Cancel",
      creating: "Creating...",
      updating: "Updating...",
      created: "Inventory created successfully",
      updated: "Inventory updated successfully",
      createError: "Error creating inventory",
      updateError: "Error updating inventory",
      uploadError: "Error uploading image",
      titleRequired: "Title is required",
      categoryRequired: "Category is required",
    },
    es: {
      createTitle: "Crear Nuevo Inventario",
      editTitle: "Editar Inventario",
      basicInfo: "Información Básica",
      title: "Título",
      titlePlaceholder: "Ingresa el título del inventario",
      description: "Descripción",
      descriptionPlaceholder:
        "Ingresa la descripción del inventario (admite Markdown)",
      category: "Categoría",
      selectCategory: "Selecciona una categoría",
      image: "Imagen",
      uploadImage: "Subir Imagen",
      imageUrl: "O ingresa URL de imagen",
      imageUrlPlaceholder: "https://ejemplo.com/imagen.jpg",
      tags: "Etiquetas",
      tagsPlaceholder: "Escribe y presiona Enter para agregar etiquetas",
      settings: "Configuración",
      public: "Inventario Público",
      publicDesc: "Cualquiera puede agregar artículos a este inventario",
      private: "Inventario Privado",
      privateDesc: "Solo usuarios seleccionados pueden agregar artículos",
      save: "Guardar Inventario",
      cancel: "Cancelar",
      creating: "Creando...",
      updating: "Actualizando...",
      created: "Inventario creado exitosamente",
      updated: "Inventario actualizado exitosamente",
      createError: "Error al crear inventario",
      updateError: "Error al actualizar inventario",
      uploadError: "Error al subir imagen",
      titleRequired: "El título es requerido",
      categoryRequired: "La categoría es requerida",
    },
  };

  const t = translations[language.code];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error(t.titleRequired);
      return;
    }

    if (!formData.categoryId) {
      toast.error(t.categoryRequired);
      return;
    }

    let imageUrl = formData.image;

    // Upload image if file is selected
    if (imageFile) {
      try {
        const uploadResponse = await uploadImageMutation.mutateAsync(imageFile);
        imageUrl = uploadResponse.data.url;
      } catch {
        toast.error(t.uploadError);
        return;
      }
    }

    // Get user ID from JWT token - check both possible claim names
    const userId = decodedToken?.sub || decodedToken?.userId;

    if (!userId) {
      alert("Unable to identify user. Please log in again.");
      return;
    }

    // For now, don't send tags during initial creation
    // We'll handle tags separately after inventory creation
    const submitData = {
      title: formData.title,
      description: formData.description || null,
      category: parseInt(formData.categoryId), // Send as enum integer
      image: imageUrl || null,
      isPublic: formData.isPublic,
      createdBy: userId,
    };

    if (isEdit) {
      // For update, we need to include the ID
      const updateData = { ...submitData, id: parseInt(id!) };
      updateMutation.mutate(updateData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (!formData.tags.includes(newTag)) {
        setFormData({
          ...formData,
          tags: [...formData.tags, newTag],
        });
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const filteredTags = existingTags.filter(
    (tag: Tag) =>
      tag.name.toLowerCase().includes(tagInput.toLowerCase()) &&
      !formData.tags.includes(tag.name)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">
          {isEdit ? t.editTitle : t.createTitle}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t.basicInfo}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">{t.title} *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder={t.titlePlaceholder}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">{t.description}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder={t.descriptionPlaceholder}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">{t.category} *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) =>
                  setFormData({ ...formData, categoryId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t.selectCategory} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category: Category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Image */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              {t.image}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="imageFile">{t.uploadImage}</Label>
              <Input
                id="imageFile"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>

            <div className="text-center text-muted-foreground">or</div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">{t.imageUrl}</Label>
              <Input
                id="imageUrl"
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                placeholder={t.imageUrlPlaceholder}
              />
            </div>

            {(formData.image || imageFile) && (
              <div className="border rounded-lg p-4">
                <img
                  src={
                    imageFile ? URL.createObjectURL(imageFile) : formData.image
                  }
                  alt="Preview"
                  className="max-w-full h-48 object-cover rounded-lg mx-auto"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tags */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="h-5 w-5" />
              {t.tags}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder={t.tagsPlaceholder}
              />
              {tagInput && filteredTags.length > 0 && (
                <div className="border rounded-lg p-2 max-h-32 overflow-y-auto">
                  {filteredTags.slice(0, 5).map((tag: Tag) => (
                    <Button
                      key={tag.id}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          tags: [...formData.tags, tag.name],
                        });
                        setTagInput("");
                      }}
                    >
                      {tag.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {tag}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {t.settings}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isPublic"
                checked={formData.isPublic}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isPublic: !!checked })
                }
              />
              <div className="space-y-1">
                <Label htmlFor="isPublic" className="font-medium">
                  {formData.isPublic ? t.public : t.private}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {formData.isPublic ? t.publicDesc : t.privateDesc}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            {createMutation.isPending || updateMutation.isPending
              ? isEdit
                ? t.updating
                : t.creating
              : t.save}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            {t.cancel}
          </Button>
        </div>
      </form>
    </div>
  );
}
