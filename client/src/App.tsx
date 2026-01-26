import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Quiz from "@/pages/Quiz";
import Courses from "@/pages/Courses";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { CreateCourse } from "./pages/CreateCourse";
import { TeacherDashboard } from "./pages/TeacherDashboard";
import { CourseEnrollment } from "./pages/CourseEnrollment";
import { StudentCalendar } from "./components/StudentCalendar";
import { AuthProvider, useAuth } from "./hooks/use-auth.tsx";
import { Layout } from "./components/Layout";

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>; [key: string]: any }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Route {...rest} component={Component} />;
}

function TeacherProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>; [key: string]: any }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (user.role !== "creator" && user.role !== "admin") {
    return <Redirect to="/" />;
  }

  return <Route {...rest} component={Component} />;
}

function CourseEnrollmentPage() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!user) return <Redirect to="/login" />;
  
  return (
    <Layout>
      <CourseEnrollment />
    </Layout>
  );
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/quiz" component={Quiz} />
      <ProtectedRoute path="/courses" component={Courses} />
      <Route path="/courses/:id" component={CourseEnrollmentPage} />
      <TeacherProtectedRoute path="/teacher" component={TeacherDashboard} />
      <ProtectedRoute 
        path="/dashboard" 
        component={() => (
          <Layout>
            <StudentCalendar />
          </Layout>
        )} 
      />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
