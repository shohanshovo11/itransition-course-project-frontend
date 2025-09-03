import LoginPage from "@/components/Login/LoginPage";
import SignUpPage from "@/components/SignUp/SignUpPage";
import { HomePage } from "@/components/Home/HomePage";
import { InventoriesPage } from "@/components/Inventories/InventoriesPage";
import { MyInventoriesPage } from "@/components/MyInventories/MyInventoriesPage";
import { AdminPage } from "@/components/Admin/AdminPage";
import { SearchPage } from "@/components/Search/SearchPage";
import { CreateEditInventoryPage } from "@/components/Inventories/CreateEditInventoryPage";
import { InventoryDetailPage } from "@/components/Inventories/InventoryDetailPage";
import { ItemDetailPage } from "@/components/Items/ItemDetailPage";
import { ItemEditRedirect } from "@/components/Items/ItemEditRedirect";
import { CreateEditItemPage } from "@/components/Items/CreateEditItemPage";
import { Layout } from "@/components/Layout/Layout";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppProvider } from "@/contexts/AppProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/inventories" element={<InventoriesPage />} />
              <Route
                path="/inventories/:id"
                element={<InventoryDetailPage />}
              />
              <Route path="/items/:id" element={<ItemDetailPage />} />
              <Route
                path="/items/:id/edit"
                element={
                  <ProtectedRoute>
                    <ItemEditRedirect />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventories/:inventoryId/items/create"
                element={
                  <ProtectedRoute>
                    <CreateEditItemPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventories/:inventoryId/items/:itemId/edit"
                element={
                  <ProtectedRoute>
                    <CreateEditItemPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Routes */}
              <Route
                path="/my-inventories"
                element={
                  <ProtectedRoute>
                    <MyInventoriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-inventory"
                element={
                  <ProtectedRoute>
                    <CreateEditInventoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventories/:id/edit"
                element={
                  <ProtectedRoute>
                    <CreateEditInventoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Layout>
        </AuthProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
