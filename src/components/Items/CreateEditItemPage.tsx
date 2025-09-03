import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import api from "@/lib/axios";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import { toast } from "sonner";
import { ArrowLeft, Save, Package } from "lucide-react";

interface CustomField {
  id: number;
  title: string;
  type:
    | "SingleLineText"
    | "MultiLineText"
    | "Numeric"
    | "DocumentImage"
    | "Boolean"
    | number;
  showInTable: boolean;
  order: number;
  inventoryId: number;
  description?: string;
}

interface CustomFieldValueFromAPI {
  customFieldId: number;
  stringValue?: string;
  numericValue?: number;
  booleanValue?: boolean;
  dateValue?: string;
}

interface Item {
  id?: number;
  name: string;
  description: string;
  inventoryId: number;
  createdBy: string;
  customFieldValues?: CustomFieldValueFromAPI[];
}

interface CustomFieldValue {
  customFieldId: number;
  stringValue?: string;
  numericValue?: number;
  booleanValue?: boolean;
  dateValue?: string;
}

export function CreateEditItemPage() {
  const { language } = useApp();
  const { inventoryId, itemId } = useParams();
  const navigate = useNavigate();
  const user = useDecodeToken();
  const queryClient = useQueryClient();
  const isEdit = !!itemId;

  const [formData, setFormData] = useState<Item>({
    name: "",
    description: "",
    inventoryId: parseInt(inventoryId || "0"),
    createdBy: user?.id || "",
  });

  const [customFieldValues, setCustomFieldValues] = useState<
    CustomFieldValue[]
  >([]);

  // Helper function to normalize field type
  const getFieldTypeString = (type: string | number): string => {
    if (typeof type === "number") {
      const typeMap = {
        0: "SingleLineText",
        1: "MultiLineText",
        2: "Numeric",
        3: "DocumentImage",
        4: "Boolean",
      };
      return typeMap[type as keyof typeof typeMap] || "SingleLineText";
    }
    return type;
  };

  // Fetch inventory details to get custom fields
  const {
    data: inventory,
    isLoading: inventoryLoading,
    error: inventoryError,
  } = useQuery({
    queryKey: ["inventory", inventoryId],
    queryFn: () => api.get(`/inventory/${inventoryId}`).then((res) => res.data),
    enabled: !!inventoryId,
  });

  // Fetch item details if editing
  const {
    data: item,
    isLoading: itemLoading,
    error: itemError,
  } = useQuery({
    queryKey: ["item", itemId],
    queryFn: () => api.get(`/item/${itemId}`).then((res) => res.data),
    enabled: !!itemId && isEdit,
  });

  // Debug logging
  useEffect(() => {
    console.log("CreateEditItemPage Debug:", {
      inventoryId,
      itemId,
      isEdit,
      inventory,
      item,
      inventoryError,
      itemError,
    });
  }, [inventoryId, itemId, isEdit, inventory, item, inventoryError, itemError]);

  // Initialize form data when item is loaded (for editing)
  useEffect(() => {
    if (item && isEdit) {
      setFormData({
        id: item.id,
        name: item.name,
        description: item.description || "",
        inventoryId: item.inventoryId,
        createdBy: item.createdBy,
      });

      // Initialize custom field values
      if (item.customFieldValues) {
        const cfValues = item.customFieldValues.map(
          (cfv: CustomFieldValueFromAPI) => ({
            customFieldId: cfv.customFieldId,
            stringValue: cfv.stringValue,
            numericValue: cfv.numericValue,
            booleanValue: cfv.booleanValue,
            dateValue: cfv.dateValue,
          })
        );
        setCustomFieldValues(cfValues);
      }
    }
  }, [item, isEdit]);

  // Initialize custom field values when inventory is loaded
  useEffect(() => {
    if (inventory?.customFields && !isEdit) {
      const initialValues = inventory.customFields.map((cf: CustomField) => ({
        customFieldId: cf.id,
        stringValue: "",
        numericValue: undefined,
        booleanValue: false,
        dateValue: "",
      }));
      setCustomFieldValues(initialValues);
    }
  }, [inventory, isEdit]);

  const createMutation = useMutation({
    mutationFn: (data: { item: Item; customFieldValues: CustomFieldValue[] }) =>
      api.post("/item", {
        item: data.item,
        customFieldValues: data.customFieldValues,
      }),
    onSuccess: () => {
      toast.success(
        isEdit ? "Item updated successfully" : "Item created successfully"
      );
      navigate(`/inventories/${inventoryId}`);
      queryClient.invalidateQueries({
        queryKey: ["inventory-items", inventoryId],
      });
    },
    onError: () => {
      toast.error("Failed to save item");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { item: Item; customFieldValues: CustomFieldValue[] }) =>
      api.put(`/item/${itemId}`, {
        item: data.item,
        customFieldValues: data.customFieldValues,
      }),
    onSuccess: () => {
      toast.success("Item updated successfully");
      navigate(`/inventories/${inventoryId}`);
      queryClient.invalidateQueries({
        queryKey: ["inventory-items", inventoryId],
      });
      queryClient.invalidateQueries({ queryKey: ["item", itemId] });
    },
    onError: () => {
      toast.error("Failed to update item");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Item name is required");
      return;
    }

    console.log("User data:", user);
    console.log("User ID:", user?.id);

    const dataToSend = {
      item: {
        ...formData,
        // Only set createdBy for new items, preserve existing value for edits
        createdBy: isEdit ? formData.createdBy : user?.id || "",
      },
      customFieldValues: customFieldValues
        .filter(
          (cfv) =>
            cfv.stringValue ||
            cfv.numericValue !== undefined ||
            cfv.booleanValue ||
            cfv.dateValue
        )
        .map((cfv) => ({
          customFieldId: cfv.customFieldId,
          stringValue: cfv.stringValue || undefined,
          numericValue: cfv.numericValue || undefined,
          booleanValue: cfv.booleanValue || undefined,
          dateValue: cfv.dateValue || undefined,
        })),
    };

    console.log("Sending data to backend:", dataToSend);

    if (isEdit) {
      updateMutation.mutate(dataToSend);
    } else {
      createMutation.mutate(dataToSend);
    }
  };

  const handleCustomFieldChange = (
    fieldId: number,
    value: string | number | boolean,
    type: string
  ) => {
    setCustomFieldValues((prev) =>
      prev.map((cfv) =>
        cfv.customFieldId === fieldId
          ? {
              ...cfv,
              stringValue:
                type === "SingleLineText" ||
                type === "MultiLineText" ||
                type === "DocumentImage"
                  ? String(value)
                  : undefined,
              numericValue:
                type === "Numeric"
                  ? (typeof value === "string"
                      ? parseFloat(value)
                      : Number(value)) || undefined
                  : undefined,
              booleanValue: type === "Boolean" ? Boolean(value) : undefined,
              dateValue: undefined, // We can add date support later if needed
            }
          : cfv
      )
    );
  };

  const getCustomFieldValue = (
    fieldId: number,
    type: string
  ): string | number | boolean => {
    const cfv = customFieldValues.find((v) => v.customFieldId === fieldId);
    if (!cfv) return type === "Boolean" ? false : "";

    switch (type) {
      case "SingleLineText":
      case "MultiLineText":
      case "DocumentImage":
        return cfv.stringValue || "";
      case "Numeric":
        return cfv.numericValue || 0;
      case "Boolean":
        return cfv.booleanValue || false;
      default:
        return "";
    }
  };

  const translations = {
    en: {
      title: isEdit ? "Edit Item" : "Create New Item",
      back: "Back to Inventory",
      name: "Name",
      description: "Description",
      customFields: "Custom Fields",
      save: isEdit ? "Update Item" : "Create Item",
      cancel: "Cancel",
      required: "Required",
    },
    es: {
      title: isEdit ? "Editar Artículo" : "Crear Nuevo Artículo",
      back: "Volver al Inventario",
      name: "Nombre",
      description: "Descripción",
      customFields: "Campos Personalizados",
      save: isEdit ? "Actualizar Artículo" : "Crear Artículo",
      cancel: "Cancelar",
      required: "Requerido",
    },
  };

  const t = translations[String(language) === "es" ? "es" : "en"];

  // Debug: log inventory data
  console.log("Inventory data:", inventory);
  console.log("Custom fields:", inventory?.customFields);

  // Show loading state
  if (inventoryLoading || (isEdit && itemLoading)) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (inventoryError || itemError) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold mb-2">Error Loading Data</h2>
          <p className="text-muted-foreground mb-4">
            {inventoryError
              ? "Failed to load inventory"
              : "Failed to load item"}
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  // Show error if inventory is required but not found
  if (!inventory && inventoryId) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold mb-2">Inventory Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The inventory for this item could not be found.
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <Button
          variant="outline"
          onClick={() => navigate(`/inventories/${inventoryId}`)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t.back}
        </Button>

        <div className="flex items-center gap-3 mb-2">
          <Package className="h-6 w-6" />
          <h1 className="text-3xl font-bold">{t.title}</h1>
        </div>
        <p className="text-muted-foreground">
          {inventory.title || inventory.name}
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{t.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Item Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">{t.name} *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Enter item name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">{t.description}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Enter item description"
                  rows={3}
                />
              </div>
            </div>

            {/* Custom Fields */}
            {inventory.customFields && inventory.customFields.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{t.customFields}</h3>
                {inventory.customFields.map((field: CustomField) => {
                  const fieldType = getFieldTypeString(field.type);
                  console.log(
                    "Field:",
                    field.title,
                    "Type:",
                    field.type,
                    "Normalized:",
                    fieldType
                  );

                  return (
                    <div key={field.id}>
                      <Label htmlFor={`cf-${field.id}`}>
                        {field.title}
                        <span className="text-red-500 ml-1">*</span>
                      </Label>

                      {fieldType === "SingleLineText" && (
                        <Input
                          id={`cf-${field.id}`}
                          value={String(
                            getCustomFieldValue(field.id, fieldType)
                          )}
                          onChange={(e) =>
                            handleCustomFieldChange(
                              field.id,
                              e.target.value,
                              fieldType
                            )
                          }
                          placeholder={`Enter ${field.title}`}
                          required
                        />
                      )}

                      {fieldType === "MultiLineText" && (
                        <Textarea
                          id={`cf-${field.id}`}
                          value={String(
                            getCustomFieldValue(field.id, fieldType)
                          )}
                          onChange={(e) =>
                            handleCustomFieldChange(
                              field.id,
                              e.target.value,
                              fieldType
                            )
                          }
                          placeholder={`Enter ${field.title}`}
                          required
                          rows={2}
                        />
                      )}

                      {fieldType === "Numeric" && (
                        <Input
                          id={`cf-${field.id}`}
                          type="number"
                          step="any"
                          value={Number(
                            getCustomFieldValue(field.id, fieldType)
                          )}
                          onChange={(e) =>
                            handleCustomFieldChange(
                              field.id,
                              e.target.value,
                              fieldType
                            )
                          }
                          placeholder={`Enter ${field.title}`}
                          required
                        />
                      )}

                      {fieldType === "Boolean" && (
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`cf-${field.id}`}
                            checked={Boolean(
                              getCustomFieldValue(field.id, fieldType)
                            )}
                            onCheckedChange={(checked) =>
                              handleCustomFieldChange(
                                field.id,
                                checked || false,
                                fieldType
                              )
                            }
                          />
                          <Label htmlFor={`cf-${field.id}`}>Yes</Label>
                        </div>
                      )}

                      {fieldType === "DocumentImage" && (
                        <Input
                          id={`cf-${field.id}`}
                          type="file"
                          accept="image/*,.pdf,.doc,.docx"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleCustomFieldChange(
                                field.id,
                                file.name,
                                fieldType
                              );
                            }
                          }}
                          required
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                <Save className="h-4 w-4 mr-2" />
                {t.save}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/inventories/${inventoryId}`)}
              >
                {t.cancel}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
