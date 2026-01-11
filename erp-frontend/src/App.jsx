import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./pages/Register";
import AuthCallback from "./pages/AuthCallback";
import Onboarding from "./pages/Onboarding"; 
import AwaitingApproval from "./pages/AwaitingApproval";
import ProtectedRoute from "./components/ProtectedRoute";
import RetailerDashboard  from "./pages/RetailerDashboard";
import SalesmanDashboard from "./pages/SalesmanDashboard";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Orders from "./pages/Orders";
import AddOrder from "./pages/AddOrder";
import EditOrder from "./pages/EditOrder";
import RetailerProfile from "./pages/RetailerProfile";
import SalesmanOrders from "./pages/SalesmanOrders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminOrderDetails from "./pages/AdminOrderDetails";
import AdminUsers from "./pages/AdminUsers";
import AdminUserDetails from "./pages/AdminUserDetails";
import AdminProducts from "./pages/AdminProducts";
import AdminPayments from "./pages/AdminPayments";
import RetailerPayment from "./pages/RetailerPayment";
import RetailerNotifyPayment from "./pages/RetailerNotifyPayment";


function App() {
  return (
   
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup/>}/>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/awaiting-approval" element={<AwaitingApproval/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/forgot-password" element={<ForgotPassword/>}/>
        <Route path="/reset-password" element={<ResetPassword/>}/>
      
        <Route element={<ProtectedRoute allowedRoles={["retailer"]} />}>
          <Route path="/dashboard/retailer" element={<RetailerDashboard />} />
          <Route path="/retailer/orders" element={<Orders/>}/>
          <Route path="retailer/orders/new" element={<AddOrder/>}/>
          <Route path="/retailer/orders/:orderId" element={<EditOrder />} />
          <Route path="/retailer/profile" element={<RetailerProfile />} />
          <Route path="/retailer/payments" element={<RetailerPayment />} />
          <Route path="/retailer/payments/new/:orderId" element={<RetailerNotifyPayment />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["salesman"]} />}>
          <Route path="/dashboard/salesman" element={<SalesmanDashboard />} />
          <Route path="/salesman/orders" element={<SalesmanOrders/>}/>
          <Route path ="/salesman/orders/new" element={<AddOrder/>}/>
          <Route path="/salesman/orders/:orderId" element={<EditOrder />} />

        </Route>
        
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/dashboard/admin" element={<AdminDashboard />}/>
          <Route path="/admin/orders" element={<AdminOrders/>}/>
          <Route path="/admin/orders/:id" element={<AdminOrderDetails />} />
          <Route path="/admin/users" element={<AdminUsers/>}/>
          <Route path="/admin/users/:id" element={<AdminUserDetails/>}/>
          <Route path="/admin/products" element={<AdminProducts/>}/>
          <Route path="/admin/payments" element={<AdminPayments/>}/>
        </Route>
      </Routes>
        
    
  );
}

export default App;
