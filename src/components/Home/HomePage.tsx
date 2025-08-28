import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/axios";
import { Inventory } from "@/types/Inventory";
import { useApp } from "@/hooks/useApp";
import { Package, Eye, User } from "lucide-react";

export function HomePage() {
  const { language } = useApp();

  const { data: latestInventories = [] } = useQuery({
    queryKey: ["latest-inventories"],
    queryFn: () => api.get("/inventories/latest").then((res) => res.data),
  });

  const { data: popularInventories = [] } = useQuery({
    queryKey: ["popular-inventories"],
    queryFn: () => api.get("/inventories/popular").then((res) => res.data),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["popular-tags"],
    queryFn: () => api.get("/tags/popular").then((res) => res.data),
  });

  const translations = {
    en: {
      welcome: "Welcome to InventoryApp",
      subtitle: "Manage your inventories and items efficiently",
      latest: "Latest Inventories",
      popular: "Most Popular Inventories",
      tagCloud: "Popular Tags",
      viewAll: "View All",
      items: "items",
      by: "by",
      explore: "Explore Inventories",
      getStarted: "Get Started",
      noImage: "No image available",
    },
    es: {
      welcome: "Bienvenido a InventoryApp",
      subtitle: "Gestiona tus inventarios y artículos de manera eficiente",
      latest: "Últimos Inventarios",
      popular: "Inventarios Más Populares",
      tagCloud: "Etiquetas Populares",
      viewAll: "Ver Todo",
      items: "artículos",
      by: "por",
      explore: "Explorar Inventarios",
      getStarted: "Comenzar",
      noImage: "No hay imagen disponible",
    },
  };

  const t = translations[language.code];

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
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>
              {t.by} {inventory.createdByUser?.name || "Unknown"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <span>
              {inventory.itemCount || 0} {t.items}
            </span>
          </div>
        </div>
        {inventory.tags && inventory.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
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

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12">
        <h1 className="text-4xl font-bold mb-4">{t.welcome}</h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          {t.subtitle}
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/inventories">
            <Button size="lg">
              <Eye className="h-5 w-5 mr-2" />
              {t.explore}
            </Button>
          </Link>
          <Link to="/create-inventory">
            <Button size="lg" variant="outline">
              <Package className="h-5 w-5 mr-2" />
              {t.getStarted}
            </Button>
          </Link>
        </div>
      </section>

      {/* Latest Inventories */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{t.latest}</h2>
          <Link to="/inventories">
            <Button variant="outline">{t.viewAll}</Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {latestInventories.slice(0, 4).map((inventory: Inventory) => (
            <InventoryCard key={inventory.id} inventory={inventory} />
          ))}
        </div>
      </section>

      {/* Popular Inventories */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{t.popular}</h2>
          <Link to="/inventories?sort=popular">
            <Button variant="outline">{t.viewAll}</Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {popularInventories.slice(0, 4).map((inventory: Inventory) => (
            <InventoryCard key={inventory.id} inventory={inventory} />
          ))}
        </div>
      </section>

      {/* Tag Cloud */}
      <section>
        <h2 className="text-2xl font-bold mb-6">{t.tagCloud}</h2>
        <div className="flex flex-wrap gap-3">
          {tags.map((tag: { id: number; name: string; count: number }) => (
            <Link
              key={tag.id}
              to={`/search?tag=${encodeURIComponent(tag.name)}`}
            >
              <Badge
                variant="outline"
                className="text-sm py-2 px-4 hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
                style={{
                  fontSize: `${Math.min(1.2, 0.8 + tag.count * 0.1)}rem`,
                }}
              >
                {tag.name} ({tag.count})
              </Badge>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
