import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminLayout from "../components/layout/AdminLayout";
import Login from "../pages/Login";
import Unauthorized from "../pages/Unauthorized";
import NotFound from "../pages/NotFound";
import Dashboard from "../pages/Dashboard";
import OrderList from "../pages/orders/OrderList";
import OrderDetail from "../pages/orders/OrderDetail";
import ProductList from "../pages/products/ProductList";
import ProductForm from "../pages/products/ProductForm";
import CategoryList from "../pages/catalog/CategoryList";
import BrandList from "../pages/catalog/BrandList";
import SportList from "../pages/catalog/SportList";
import FitnessGoalList from "../pages/catalog/FitnessGoalList";
import CouponList from "../pages/coupons/CouponList";
import CustomerList from "../pages/customers/CustomerList";
import CustomerDetail from "../pages/customers/CustomerDetail";
import ReturnsList from "../pages/returns/ReturnsList";
import TicketList from "../pages/support/TicketList";
import ComponentsDemo from "../pages/_ComponentsDemo";
import DeliveryAgent from "../pages/delivery/DeliveryAgent";
import DeliveryAgentDetails from "../pages/delivery/DeliveryAgentDetails";
import CreateDeliveryAgent from "../pages/delivery/CreateDeliveryAgent";
import PendingDeliveries from "../pages/delivery/PendingDeliveries";
import NotificationPage from "../pages/Notifications";
import Reviews from "../pages/Reviews";
import PendingReturnPickups from "../pages/returns/PendingReturnPickUps";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/:id" element={<ProductForm />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />
          <Route path="/categories" element={<CategoryList />} />
          <Route path="/brands" element={<BrandList />} />
          <Route path="/sports" element={<SportList />} />
          <Route path="/fitness-goals" element={<FitnessGoalList />} />
          <Route path="/coupons" element={<CouponList />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="/returns" element={<ReturnsList />} />
          <Route path="/support" element={<TicketList />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/delivery" element={<DeliveryAgent />} />
          <Route path="/delivery/:id" element={<DeliveryAgentDetails />} />
          <Route path="/delivery/new" element={<CreateDeliveryAgent />} />
          <Route path="/delivery/pending" element={<PendingDeliveries />} />
          <Route path="/notifications" element={<NotificationPage />} />
          <Route
            path="/pending-verification"
            element={<PendingReturnPickups />}
          />

          {/* Temporary demo route for src/components/common — remove once feature pages consume these components directly. */}
          <Route path="/_demo" element={<ComponentsDemo />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
