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

import PagesList from "@/pages/admin/modules/pages/PagesList";
import PageEdit from "@/pages/admin/modules/pages/PageEdit";
import ProjectsList from "@/pages/admin/modules/projects/ProjectsList";
import ProjectEdit from "@/pages/admin/modules/projects/ProjectEdit";
import ServicesList from "@/pages/admin/modules/services/ServicesList";
import ServiceEdit from "@/pages/admin/modules/services/ServiceEdit";
import PostsList from "@/pages/admin/modules/posts/PostsList";
import PostEdit from "@/pages/admin/modules/posts/PostEdit";
import JobsList from "@/pages/admin/modules/jobs/JobsList";
import JobEdit from "@/pages/admin/modules/jobs/JobEdit";
import Taxonomies from "@/pages/admin/modules/Taxonomies";
import Team from "@/pages/admin/modules/Team";
import Clients from "@/pages/admin/modules/Clients";
import Timeline from "@/pages/admin/modules/Timeline";
import Stats from "@/pages/admin/modules/Stats";
import Countries from "@/pages/admin/modules/Countries";
import ContactMessages from "@/pages/admin/modules/ContactMessages";
import JobApplications from "@/pages/admin/modules/JobApplications";
import Comments from "@/pages/admin/modules/Comments";
import Newsletter from "@/pages/admin/modules/Newsletter";
import MediaLibrary from "@/pages/admin/modules/MediaLibrary";
import UsersRoles from "@/pages/admin/modules/UsersRoles";
import Settings from "@/pages/admin/modules/Settings";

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
              <Route path="pages" element={<PagesList />} />
              <Route path="pages/:id" element={<PageEdit />} />
              <Route path="projects" element={<ProjectsList />} />
              <Route path="projects/:id" element={<ProjectEdit />} />
              <Route path="services" element={<ServicesList />} />
              <Route path="services/:id" element={<ServiceEdit />} />
              <Route path="posts" element={<PostsList />} />
              <Route path="posts/:id" element={<PostEdit />} />
              <Route path="jobs" element={<JobsList />} />
              <Route path="jobs/:id" element={<JobEdit />} />
              <Route path="taxonomies" element={<Taxonomies />} />
              <Route path="team" element={<Team />} />
              <Route path="clients" element={<Clients />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="stats" element={<Stats />} />
              <Route path="countries" element={<Countries />} />
              <Route path="messages" element={<ContactMessages />} />
              <Route path="applications" element={<JobApplications />} />
              <Route path="comments" element={<Comments />} />
              <Route path="newsletter" element={<Newsletter />} />
              <Route path="media" element={<MediaLibrary />} />
              <Route path="users" element={<ProtectedRoute requireAdmin><UsersRoles /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute requireAdmin><Settings /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
