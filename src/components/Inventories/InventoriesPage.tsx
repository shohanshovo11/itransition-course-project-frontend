import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/axios";
import { Inventory } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import { Package, User, Filter, Grid, List } from "lucide-react";

export function InventoriesPage() {
  const { language } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "latest");
  const [category, setCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: inventories = [], isLoading } = useQuery({
    queryKey: ["inventories", searchQuery, sortBy, category],
    queryFn: () =>
      api
        .get("/inventory/public", {
          params: {
            search: searchQuery,
            sort: sortBy,
            category: category === "all" ? undefined : category,
          },
        })
        .then((res) => res.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories").then((res) => res.data),
  });

  const translations = {
    en: {
      title: "All Inventories",
      search: "Search inventories...",
      sortBy: "Sort by",
      category: "Category",
      allCategories: "All Categories",
      latest: "Latest",
      popular: "Most Popular",
      alphabetical: "A-Z",
      items: "items",
      by: "by",
      noResults: "No inventories found",
      tryDifferent: "Try adjusting your search criteria",
      loading: "Loading inventories...",
    },
    es: {
      title: "Todos los Inventarios",
      search: "Buscar inventarios...",
      sortBy: "Ordenar por",
      category: "Categoría",
      allCategories: "Todas las Categorías",
      latest: "Más Recientes",
      popular: "Más Populares",
      alphabetical: "A-Z",
      items: "artículos",
      by: "por",
      noResults: "No se encontraron inventarios",
      tryDifferent: "Intenta ajustar tus criterios de búsqueda",
      loading: "Cargando inventarios...",
    },
  };

  const t = translations[language.code];

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set("q", value);
    } else {
      newParams.delete("q");
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    const newParams = new URLSearchParams(searchParams);
    newParams.set("sort", value);
    setSearchParams(newParams);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    const newParams = new URLSearchParams(searchParams);
    if (value === "all") {
      newParams.delete("category");
    } else {
      newParams.set("category", value);
    }
    setSearchParams(newParams);
  };

  const InventoryCard = ({ inventory }: { inventory: Inventory }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        {inventory.image && (
          <div className="w-full h-48 rounded-lg overflow-hidden mb-3">
            <img
              src={inventory.image}
              alt={inventory.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
        <CardTitle className="text-lg">
          <Link
            to={`/inventories/${inventory.id}`}
            className="hover:text-primary transition-colors"
          >
            {inventory.title}
          </Link>
        </CardTitle>
        {inventory.description && (
          <CardDescription className="line-clamp-2">
            {inventory.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>
              {t.by} {inventory.createdByUser?.name || "Unknown"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <span>
              {inventory.items?.length || 0} {t.items}
            </span>
          </div>
        </div>
        {inventory.tags && inventory.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {inventory.tags.slice(0, 3).map((tag) => (
              <Badge key={tag.id} variant="secondary" className="text-xs">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const InventoryListItem = ({ inventory }: { inventory: Inventory }) => (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          {inventory.image && (
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={inventory.image}
                alt={inventory.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1">
              <Link
                to={`/inventories/${inventory.id}`}
                className="hover:text-primary transition-colors"
              >
                {inventory.title}
              </Link>
            </h3>
            {inventory.description && (
              <p className="text-muted-foreground text-sm line-clamp-2 mb-2">
                {inventory.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>
                  {t.by} {inventory.createdByUser?.name || "Unknown"}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Package className="h-4 w-4" />
                <span>
                  {inventory.items?.length || 0} {t.items}
                </span>
              </div>
            </div>
            {inventory.tags && inventory.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {inventory.tags.slice(0, 5).map((tag) => (
                  <Badge key={tag.id} variant="secondary" className="text-xs">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder={t.search}
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full"
          />
        </div>
        <Select value={sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder={t.sortBy} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">{t.latest}</SelectItem>
            <SelectItem value="popular">{t.popular}</SelectItem>
            <SelectItem value="alphabetical">{t.alphabetical}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder={t.category} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.allCategories}</SelectItem>
            {categories.map((cat: { id: number; name: string }) => (
              <SelectItem key={cat.id} value={cat.name.toLowerCase()}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {inventories.length === 0 ? (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">{t.noResults}</h3>
          <p className="text-muted-foreground">{t.tryDifferent}</p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }
        >
          {inventories.map((inventory: Inventory) =>
            viewMode === "grid" ? (
              <InventoryCard key={inventory.id} inventory={inventory} />
            ) : (
              <InventoryListItem key={inventory.id} inventory={inventory} />
            )
          )}
        </div>
      )}
    </div>
  );
}
