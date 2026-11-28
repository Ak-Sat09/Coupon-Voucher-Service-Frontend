import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import Dashboard from "./components/Dashboard";
import CouponDetail from "./components/CouponDetails";
import SellerDashboard from "./components/SellerDashboard";
import RoleSelect from "./components/RoleSelect";
import TaskSheet from "./pages/TaskSheet";
import { CodeLoginPage, ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from "./pages/AccountPages";

function App() {
  return (
    <>
      <Routes>

        {/* Default */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login/code" element={<CodeLoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
<Route path="/tasks" element={<TaskSheet />} />

        {/* Coupons */}
        <Route path="/coupons" element={<Dashboard />} />
        <Route path="/coupon/:id" element={<CouponDetail />} />

        <Route path="/seller" element={<SellerDashboard />} />



        <Route path="/role" element={<RoleSelect />} />

        

        {/* fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>

      <Toaster position="bottom-right" />
    </>
  );
}

export default App;
