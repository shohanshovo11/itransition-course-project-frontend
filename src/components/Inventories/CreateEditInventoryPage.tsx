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
  Plus,
  Trash2,
  GripVertical,
  Type,
  FileText,
  Hash as NumberIcon,
  Link,
  CheckSquare,
} from "lucide-react";

interface CustomField {
  id?: number;
  title: string;
  description: string;
  type:
    | "SingleLineText"
    | "MultiLineText"
    | "Numeric"
    | "DocumentImage"
    | "Boolean";
  showInTable: boolean;
  order: number;
  inventoryId?: number;
}

interface CustomFieldRequest {
  title: string;
  description: string;
  type: number;
  showInTable: boolean;
  inventoryId: number;
  order: number;
}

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
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [newField, setNewField] = useState<CustomField>({
    title: "",
    description: "",
    type: "SingleLineText",
    showInTable: false,
    order: 0,
  });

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

  const { data: inventoryCustomFields = [] } = useQuery({
    queryKey: ["custom-fields", id],
    queryFn: () =>
      api.get(`/customfield/inventory/${id}`).then((res) => res.data),
    enabled: isEdit,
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

  const createCustomFieldMutation = useMutation({
    mutationFn: (field: CustomFieldRequest) => api.post("/customfield", field),
    onSuccess: () => {
      if (isEdit && id) {
        queryClient.invalidateQueries({ queryKey: ["custom-fields", id] });
      }
      toast.success("Custom field added successfully");
    },
    onError: () => {
      toast.error("Failed to add custom field");
    },
  });

  const updateCustomFieldMutation = useMutation({
    mutationFn: ({ fieldId, field }: { fieldId: number; field: CustomField }) =>
      api.put(`/customfield/${fieldId}`, field),
    onSuccess: () => {
      if (isEdit && id) {
        queryClient.invalidateQueries({ queryKey: ["custom-fields", id] });
      }
      toast.success("Custom field updated successfully");
    },
    onError: () => {
      toast.error("Failed to update custom field");
    },
  });

  const deleteCustomFieldMutation = useMutation({
    mutationFn: (fieldId: number) => api.delete(`/customfield/${fieldId}`),
    onSuccess: () => {
      if (isEdit && id) {
        queryClient.invalidateQueries({ queryKey: ["custom-fields", id] });
      }
      toast.success("Custom field deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete custom field");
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

  useEffect(() => {
    if (inventoryCustomFields && isEdit) {
      console.log("Loading inventory custom fields:", inventoryCustomFields);
      setCustomFields(inventoryCustomFields);
    }
  }, [inventoryCustomFields, isEdit]);

  useEffect(() => {
    console.log(
      "CustomFields state changed:",
      customFields.length,
      customFields
    );
  }, [customFields]);

  // Custom field management functions
  const getFieldTypeCount = (type: CustomField["type"]) => {
    return customFields.filter((field) => field.type === type).length;
  };

  const getFieldTypeIcon = (type: CustomField["type"]) => {
    switch (type) {
      case "SingleLineText":
        return <Type className="h-4 w-4" />;
      case "MultiLineText":
        return <FileText className="h-4 w-4" />;
      case "Numeric":
        return <NumberIcon className="h-4 w-4" />;
      case "DocumentImage":
        return <Link className="h-4 w-4" />;
      case "Boolean":
        return <CheckSquare className="h-4 w-4" />;
      default:
        return <Type className="h-4 w-4" />;
    }
  };

  // Helper function to convert string type to enum number
  const getTypeEnum = (type: string) => {
    switch (type) {
      case "SingleLineText":
        return 0;
      case "MultiLineText":
        return 1;
      case "Numeric":
        return 2;
      case "DocumentImage":
        return 3;
      case "Boolean":
        return 4;
      default:
        return 0;
    }
  };

  const addCustomField = () => {
    if (!newField.title.trim()) {
      toast.error("Field title is required");
      return;
    }

    if (getFieldTypeCount(newField.type) >= 3) {
      toast.error(`Maximum of 3 ${newField.type} fields allowed`);
      return;
    }

    if (isEdit && id) {
      const customFieldData: CustomFieldRequest = {
        title: newField.title,
        description: newField.description || "",
        type: getTypeEnum(newField.type),
        showInTable: newField.showInTable,
        inventoryId: parseInt(id),
        order: customFields.length,
      };
      createCustomFieldMutation.mutate(customFieldData);
    } else {
      // For new inventories, add to local state
      const fieldToAdd = {
        ...newField,
        order: customFields.length,
        inventoryId: id ? parseInt(id) : undefined,
      };
      const newFieldWithId = { ...fieldToAdd, id: Date.now() };
      console.log("Adding field to state:", newFieldWithId);
      console.log("Current customFields before:", customFields);

      setCustomFields((prev) => {
        const updated = [...prev, newFieldWithId];
        console.log("Updated customFields:", updated);
        return updated;
      });

      toast.success("Custom field added successfully");
    }

    // Reset form after a small delay to ensure state update completes
    setTimeout(() => {
      setNewField({
        title: "",
        description: "",
        type: "SingleLineText",
        showInTable: false,
        order: 0,
      });
    }, 100);
  };

  const updateCustomField = (
    fieldId: number,
    updates: Partial<CustomField>
  ) => {
    if (isEdit) {
      const field = customFields.find((f) => f.id === fieldId);
      if (field) {
        updateCustomFieldMutation.mutate({
          fieldId,
          field: { ...field, ...updates },
        });
      }
    } else {
      setCustomFields((prev) =>
        prev.map((field) =>
          field.id === fieldId ? { ...field, ...updates } : field
        )
      );
    }
  };

  const deleteCustomField = (fieldId: number) => {
    if (isEdit) {
      deleteCustomFieldMutation.mutate(fieldId);
    } else {
      setCustomFields((prev) => prev.filter((field) => field.id !== fieldId));
    }
  };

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
      customFields: "Custom Fields",
      customFieldsDesc: "Define custom fields for items in this inventory",
      addField: "Add Custom Field",
      fieldTitle: "Field Title",
      fieldTitlePlaceholder: "Enter field title",
      fieldDescription: "Field Description",
      fieldDescriptionPlaceholder: "Enter field description (optional)",
      fieldType: "Field Type",
      showInTable: "Show in table",
      singleLineText: "Single Line Text",
      multiLineText: "Multi Line Text",
      numeric: "Numeric",
      documentImage: "Document/Image Link",
      boolean: "True/False (Checkbox)",
      fieldLimits: "Up to 3 fields of each type allowed",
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
      customFields: "Campos Personalizados",
      customFieldsDesc:
        "Define campos personalizados para los artículos en este inventario",
      addField: "Agregar Campo Personalizado",
      fieldTitle: "Título del Campo",
      fieldTitlePlaceholder: "Ingresa el título del campo",
      fieldDescription: "Descripción del Campo",
      fieldDescriptionPlaceholder:
        "Ingresa la descripción del campo (opcional)",
      fieldType: "Tipo de Campo",
      showInTable: "Mostrar en tabla",
      singleLineText: "Texto de Una Línea",
      multiLineText: "Texto de Múltiples Líneas",
      numeric: "Numérico",
      documentImage: "Enlace de Documento/Imagen",
      boolean: "Verdadero/Falso (Casilla)",
      fieldLimits: "Se permiten hasta 3 campos de cada tipo",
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
      try {
        // Create the inventory first
        const inventoryResponse = await createMutation.mutateAsync(submitData);
        const newInventoryId = inventoryResponse.data.id;

        // Create all custom fields for the new inventory
        if (customFields.length > 0) {
          const customFieldPromises = customFields.map((field, index) => {
            const customFieldData: CustomFieldRequest = {
              title: field.title,
              description: field.description || "",
              type: getTypeEnum(field.type),
              showInTable: field.showInTable,
              inventoryId: newInventoryId,
              order: index,
            };
            return createCustomFieldMutation.mutateAsync(customFieldData);
          });

          // Wait for all custom fields to be created
          await Promise.all(customFieldPromises);
        }

        // Navigate to the new inventory page
        navigate(`/inventories/${newInventoryId}`);
      } catch (error) {
        console.error("Error creating inventory or custom fields:", error);
        toast.error(t.createError);
      }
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

        {/* Custom Fields */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {t.customFields}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {t.customFieldsDesc}
            </p>
            <p className="text-xs text-muted-foreground">{t.fieldLimits}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Debug info */}
            <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
              Debug: {customFields.length} custom fields in state
              {customFields.length > 0 && (
                <div>Fields: {customFields.map((f) => f.title).join(", ")}</div>
              )}
            </div>

            {/* Existing Custom Fields */}
            {customFields.length > 0 ? (
              <div className="space-y-3">
                {customFields.map((field) => (
                  <div
                    key={field.id}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      {getFieldTypeIcon(field.type)}
                      <div className="flex-1">
                        <div className="font-medium">{field.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {field.description || field.type}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {field.showInTable && (
                        <Badge variant="secondary" className="text-xs">
                          Show in table
                        </Badge>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => field.id && deleteCustomField(field.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                No custom fields added yet. Add your first field below.
              </div>
            )}

            {/* Add New Field Form */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">{t.addField}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fieldTitle">{t.fieldTitle} *</Label>
                  <Input
                    id="fieldTitle"
                    value={newField.title}
                    onChange={(e) =>
                      setNewField({ ...newField, title: e.target.value })
                    }
                    placeholder={t.fieldTitlePlaceholder}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fieldType">{t.fieldType}</Label>
                  <Select
                    value={newField.type}
                    onValueChange={(value: CustomField["type"]) =>
                      setNewField({ ...newField, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        value="SingleLineText"
                        disabled={getFieldTypeCount("SingleLineText") >= 3}
                      >
                        {t.singleLineText} (
                        {getFieldTypeCount("SingleLineText")}/3)
                      </SelectItem>
                      <SelectItem
                        value="MultiLineText"
                        disabled={getFieldTypeCount("MultiLineText") >= 3}
                      >
                        {t.multiLineText} ({getFieldTypeCount("MultiLineText")}
                        /3)
                      </SelectItem>
                      <SelectItem
                        value="Numeric"
                        disabled={getFieldTypeCount("Numeric") >= 3}
                      >
                        {t.numeric} ({getFieldTypeCount("Numeric")}/3)
                      </SelectItem>
                      <SelectItem
                        value="DocumentImage"
                        disabled={getFieldTypeCount("DocumentImage") >= 3}
                      >
                        {t.documentImage} ({getFieldTypeCount("DocumentImage")}
                        /3)
                      </SelectItem>
                      <SelectItem
                        value="Boolean"
                        disabled={getFieldTypeCount("Boolean") >= 3}
                      >
                        {t.boolean} ({getFieldTypeCount("Boolean")}/3)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="fieldDescription">{t.fieldDescription}</Label>
                  <Input
                    id="fieldDescription"
                    value={newField.description}
                    onChange={(e) =>
                      setNewField({ ...newField, description: e.target.value })
                    }
                    placeholder={t.fieldDescriptionPlaceholder}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showInTable"
                    checked={newField.showInTable}
                    onCheckedChange={(checked) =>
                      setNewField({ ...newField, showInTable: !!checked })
                    }
                  />
                  <Label htmlFor="showInTable">{t.showInTable}</Label>
                </div>

                <div className="md:col-span-2">
                  <Button
                    type="button"
                    onClick={addCustomField}
                    disabled={!newField.title.trim()}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {t.addField}
                  </Button>
                </div>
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
