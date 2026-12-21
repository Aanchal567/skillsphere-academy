import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import {
  BookOpen,
  LayoutDashboard,
  UserCircle,
  Users,
  ClipboardList,
  Receipt,
  Mail,
} from "lucide-react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DashboardShell from "./components/DashboardShell";
import { StudentRoute, AdminRoute } from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import { Login, Register } from "./pages/Auth";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import MyCourses from "./pages/student/MyCourses";
import Learn from "./pages/student/Learn";
import Profile from "./pages/student/Profile";

import Overview from "./pages/admin/Overview";
import AdminCourses from "./pages/admin/AdminCourses";
import CourseForm from "./pages/admin/CourseForm";
import Students from "./pages/admin/Students";
import Enrollments from "./pages/admin/Enrollments";
import Sales from "./pages/admin/Sales";
import Inbox from "./pages/admin/Inbox";

const studentNav = [
  { to: "/dashboard", label: "My Courses", icon: BookOpen, end: true },
  { to: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

const adminNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/enrollments", label: "Enrollments", icon: ClipboardList },
  { to: "/admin/sales", label: "Sales & Revenue", icon: Receipt },
  { to: "/admin/inbox", label: "Inbox", icon: Mail },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// public pages share the navbar + footer
function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/dashboard"
          element={
            <StudentRoute>
              <DashboardShell items={studentNav} label="Student" />
            </StudentRoute>
          }
        >
          <Route index element={<MyCourses />} />
          <Route path="learn/:courseId" element={<Learn />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <DashboardShell items={adminNav} label="Admin" dark />
            </AdminRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="courses/new" element={<CourseForm />} />
          <Route path="courses/:id" element={<CourseForm />} />
          <Route path="students" element={<Students />} />
          <Route path="enrollments" element={<Enrollments />} />
          <Route path="sales" element={<Sales />} />
          <Route path="inbox" element={<Inbox />} />
        </Route>
      </Routes>
    </>
  );
}
