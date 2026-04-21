import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import SiteLayout from "@/components/layout/SiteLayout";
import Home from "@/pages/public/Home";
import StubPage from "@/pages/public/StubPage";
import NotFound from "@/pages/NotFound";

import AdminLogin from "@/pages/admin/AdminLogin";
import AdminSignup from "@/pages/admin/AdminSignup";
import ForgotPassword from "@/pages/admin/ForgotPassword";
import ResetPassword from "@/pages/admin/ResetPassword";
import NoAccess from "@/pages/admin/NoAccess";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminPlaceholder from "@/pages/admin/AdminPlaceholder";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* PUBLIC */}
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<StubPage title="About Us" eyebrow="Our Story" />} />
              <Route path="/services" element={<StubPage title="Our Services" eyebrow="What We Do" />} />
              <Route path="/services/:slug" element={<StubPage title="Service Detail" />} />
              <Route path="/projects" element={<StubPage title="Our Projects" eyebrow="Portfolio" />} />
              <Route path="/projects/:slug" element={<StubPage title="Project Detail" />} />
              <Route path="/careers" element={<StubPage title="Careers" eyebrow="Join Us" />} />
              <Route path="/careers/:slug" element={<StubPage title="Job Opening" />} />
              <Route path="/blog" element={<StubPage title="Blog" eyebrow="Insights" />} />
              <Route path="/blog/:slug" element={<StubPage title="Article" />} />
              <Route path="/contact" element={<StubPage title="Contact Us" eyebrow="Get in Touch" />} />
              <Route path="/privacy-policy" element={<StubPage title="Privacy Policy" />} />
              <Route path="/terms" element={<StubPage title="Terms of Service" />} />
            </Route>

            {/* AUTH */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/signup" element={<AdminSignup />} />
            <Route path="/admin/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin/no-access" element={<NoAccess />} />

            {/* ADMIN */}
            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="pages" element={<AdminPlaceholder title="Pages" />} />
              <Route path="projects" element={<AdminPlaceholder title="Projects" />} />
              <Route path="services" element={<AdminPlaceholder title="Services" />} />
              <Route path="posts" element={<AdminPlaceholder title="Blog Posts" />} />
              <Route path="jobs" element={<AdminPlaceholder title="Jobs" />} />
              <Route path="taxonomies" element={<AdminPlaceholder title="Taxonomies" />} />
              <Route path="team" element={<AdminPlaceholder title="Team" />} />
              <Route path="clients" element={<AdminPlaceholder title="Clients & Awards" />} />
              <Route path="timeline" element={<AdminPlaceholder title="Timeline" />} />
              <Route path="stats" element={<AdminPlaceholder title="Stats" />} />
              <Route path="countries" element={<AdminPlaceholder title="Countries" />} />
              <Route path="messages" element={<AdminPlaceholder title="Contact Messages" />} />
              <Route path="applications" element={<AdminPlaceholder title="Job Applications" />} />
              <Route path="comments" element={<AdminPlaceholder title="Blog Comments" />} />
              <Route path="newsletter" element={<AdminPlaceholder title="Newsletter Subscribers" />} />
              <Route path="media" element={<AdminPlaceholder title="Media Library" />} />
              <Route path="users" element={<ProtectedRoute requireAdmin><AdminPlaceholder title="Users & Roles" /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute requireAdmin><AdminPlaceholder title="Site Settings" /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
