import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, Link } from "react-router-dom";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/axios";
import { Inventory, Item } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import {
  Search,
  Package,
  FileText,
  User,
  Heart,
  Tag,
  Filter,
} from "lucide-react";

export function SearchPage() {
  const { language } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [activeTab, setActiveTab] = useState("all");

  const tagQuery = searchParams.get("tag");

  useEffect(() => {
    const query = searchParams.get("q") || "";
    setSearchQuery(query);
  }, [searchParams]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", searchQuery, tagQuery],
    queryFn: () =>
      api
        .get("/search", {
          params: {
            q: searchQuery,
            tag: tagQuery,
          },
        })
        .then((res) => res.data),
    enabled: !!(searchQuery || tagQuery),
  });

  const translations = {
    en: {
      title: "Search Results",
      searchPlaceholder: "Search inventories and items...",
      all: "All",
      inventories: "Inventories",
      items: "Items",
      noResults: "No results found",
      tryDifferent: "Try searching with different keywords",
      searchFor: "Search results for",
      tagResults: "Results for tag",
      loading: "Searching...",
      resultsCount: "results",
      by: "by",
      in: "in",
      likes: "likes",
      itemCount: "items",
    },
    es: {
      title: "Resultados de Búsqueda",
      searchPlaceholder: "Buscar inventarios y artículos...",
      all: "Todo",
      inventories: "Inventarios",
      items: "Artículos",
      noResults: "No se encontraron resultados",
      tryDifferent: "Intenta buscar con palabras clave diferentes",
      searchFor: "Resultados de búsqueda para",
      tagResults: "Resultados para la etiqueta",
      loading: "Buscando...",
      resultsCount: "resultados",
      by: "por",
      in: "en",
      likes: "me gusta",
      itemCount: "artículos",
    },
  };

  const t = translations[language.code];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const newParams = new URLSearchParams();
      newParams.set("q", searchQuery.trim());
      setSearchParams(newParams);
    }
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
              {inventory.itemCount || 0} {t.itemCount}
            </span>
          </div>
        </div>
        {inventory.tags && inventory.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {inventory.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag.id}
                to={`/search?tag=${encodeURIComponent(tag.name)}`}
              >
                <Badge
                  variant="secondary"
                  className="text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {tag.name}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ItemCard = ({ item }: { item: Item }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          <Link
            to={`/items/${item.id}`}
            className="hover:text-primary transition-colors"
          >
            {item.name}
          </Link>
        </CardTitle>
        {item.description && (
          <CardDescription className="line-clamp-2">
            {item.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span>
                {t.in}{" "}
                <Link
                  to={`/inventories/${item.inventoryId}`}
                  className="text-primary hover:underline"
                >
                  {item.inventory?.title || "Unknown Inventory"}
                </Link>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span>
                {item.likes || 0} {t.likes}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>
              {t.by} {item.createdByUser?.name || "Unknown"}
            </span>
          </div>
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.slice(0, 3).map((tag) => (
                <Link
                  key={tag.id}
                  to={`/search?tag=${encodeURIComponent(tag.name)}`}
                >
                  <Badge
                    variant="outline"
                    className="text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    {tag.name}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const results = searchResults || { inventories: [], items: [], total: 0 };
  const totalResults = results.inventories.length + results.items.length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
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
        {(searchQuery || tagQuery) && (
          <div className="flex items-center gap-2 mt-2 text-muted-foreground">
            {tagQuery ? (
              <>
                <Tag className="h-4 w-4" />
                <span>
                  {t.tagResults}: "{tagQuery}"
                </span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>
                  {t.searchFor}: "{searchQuery}"
                </span>
              </>
            )}
            <Badge variant="outline">
              {totalResults} {t.resultsCount}
            </Badge>
          </div>
        )}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button type="submit">
          <Search className="h-4 w-4 mr-2" />
          Search
        </Button>
      </form>

      {/* Results */}
      {totalResults === 0 ? (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">{t.noResults}</h3>
          <p className="text-muted-foreground">{t.tryDifferent}</p>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">
              {t.all}
              <Badge variant="secondary" className="ml-2">
                {totalResults}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="inventories">
              <Package className="h-4 w-4 mr-1" />
              {t.inventories}
              <Badge variant="secondary" className="ml-2">
                {results.inventories.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="items">
              <FileText className="h-4 w-4 mr-1" />
              {t.items}
              <Badge variant="secondary" className="ml-2">
                {results.items.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            {results.inventories.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  {t.inventories}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.inventories
                    .slice(0, 6)
                    .map((inventory: Inventory) => (
                      <InventoryCard key={inventory.id} inventory={inventory} />
                    ))}
                </div>
              </div>
            )}
            {results.items.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {t.items}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.items.slice(0, 6).map((item: Item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="inventories">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.inventories.map((inventory: Inventory) => (
                <InventoryCard key={inventory.id} inventory={inventory} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="items">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.items.map((item: Item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
