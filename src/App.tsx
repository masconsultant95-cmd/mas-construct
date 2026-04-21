import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import SiteLayout from "@/components/layout/SiteLayout";
import Home from "@/pages/public/Home";
import About from "@/pages/public/About";
import Services from "@/pages/public/Services";
import ServiceDetail from "@/pages/public/ServiceDetail";
import Projects from "@/pages/public/Projects";
import ProjectDetail from "@/pages/public/ProjectDetail";
import Blog from "@/pages/public/Blog";
import BlogPost from "@/pages/public/BlogPost";
import Careers from "@/pages/public/Careers";
import JobDetail from "@/pages/public/JobDetail";
import Contact from "@/pages/public/Contact";
import CmsPage from "@/pages/public/CmsPage";
import NotFound from "@/pages/NotFound";

import AdminLogin from "@/pages/admin/AdminLogin";
import AdminSignup from "@/pages/admin/AdminSignup";
import ForgotPassword from "@/pages/admin/ForgotPassword";
import ResetPassword from "@/pages/admin/ResetPassword";
import NoAccess from "@/pages/admin/NoAccess";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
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
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/careers/:slug" element={<JobDetail />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<CmsPage slug="privacy-policy" fallbackTitle="Privacy Policy" />} />
              <Route path="/terms" element={<CmsPage slug="terms" fallbackTitle="Terms of Service" />} />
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
