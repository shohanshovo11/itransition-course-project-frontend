import { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useApp } from "@/hooks/useApp";
import useDecodeToken from "@/hooks/useDecodeToken";
import {
  Search,
  Moon,
  Sun,
  Globe,
  User,
  LogOut,
  Home,
  Package,
  Users,
  Plus,
} from "lucide-react";
import { useState } from "react";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated, logout } = useAuth();
  const { theme, language, toggleTheme, setLanguage } = useApp();
  const user = useDecodeToken();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const translations = {
    en: {
      search: "Search inventories and items...",
      home: "Home",
      inventories: "Inventories",
      myInventories: "My Inventories",
      admin: "Admin",
      profile: "Profile",
      settings: "Settings",
      logout: "Logout",
      login: "Login",
      signup: "Sign Up",
      create: "Create Inventory",
      language: "Language",
      theme: "Theme",
    },
    es: {
      search: "Buscar inventarios y artículos...",
      home: "Inicio",
      inventories: "Inventarios",
      myInventories: "Mis Inventarios",
      admin: "Administrador",
      profile: "Perfil",
      settings: "Configuración",
      logout: "Cerrar Sesión",
      login: "Iniciar Sesión",
      signup: "Registrarse",
      create: "Crear Inventario",
      language: "Idioma",
      theme: "Tema",
    },
  };

  const t = translations[language.code];

  return (
    <div className={`min-h-screen ${theme.mode === "dark" ? "dark" : ""}`}>
      <div className="bg-background text-foreground">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4">
            <div className="flex h-16 items-center justify-between">
              {/* Logo */}
              <Link to="/" className="flex items-center space-x-2">
                <Package className="h-6 w-6" />
                <span className="font-bold text-xl">InventoryApp</span>
              </Link>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder={t.search}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </form>

              {/* Navigation */}
              <nav className="flex items-center space-x-4">
                {isAuthenticated ? (
                  <>
                    <Link to="/">
                      <Button variant="ghost" size="sm">
                        <Home className="h-4 w-4 mr-2" />
                        {t.home}
                      </Button>
                    </Link>
                    <Link to="/inventories">
                      <Button variant="ghost" size="sm">
                        <Package className="h-4 w-4 mr-2" />
                        {t.inventories}
                      </Button>
                    </Link>
                    <Link to="/my-inventories">
                      <Button variant="ghost" size="sm">
                        <User className="h-4 w-4 mr-2" />
                        {t.myInventories}
                      </Button>
                    </Link>
                    <Link to="/create-inventory">
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        {t.create}
                      </Button>
                    </Link>
                    {user?.role === "Admin" && (
                      <Link to="/admin">
                        <Button variant="ghost" size="sm">
                          <Users className="h-4 w-4 mr-2" />
                          {t.admin}
                        </Button>
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <Link to="/login">
                      <Button variant="ghost" size="sm">
                        {t.login}
                      </Button>
                    </Link>
                    <Link to="/signup">
                      <Button size="sm">{t.signup}</Button>
                    </Link>
                  </>
                )}

                {/* Theme Toggle */}
                <Button variant="ghost" size="sm" onClick={toggleTheme}>
                  {theme.mode === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>

                {/* Language Toggle */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setLanguage(
                      language.code === "en"
                        ? { code: "es", name: "Español" }
                        : { code: "en", name: "English" }
                    )
                  }
                >
                  <Globe className="h-4 w-4" />
                  <span className="ml-1">{language.code.toUpperCase()}</span>
                </Button>

                {isAuthenticated && (
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    {t.logout}
                  </Button>
                )}
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">{children}</main>
      </div>
    </div>
  );
}
