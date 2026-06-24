import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext.js";
import { AppShell } from "./components/AppShell.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { LoginPage } from "./pages/LoginPage.js";
import { NewTicketPage } from "./pages/NewTicketPage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthenticatedShell />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "tickets/new", element: <NewTicketPage /> },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export function AuthenticatedShell() {
  const { error, isCheckingSession, isLoggingIn, login, user } = useAuth();

  if (isCheckingSession) {
    return <div className="loading-state auth-loading">Checking session...</div>;
  }

  if (!user) {
    return <LoginPage error={error} isLoading={isLoggingIn} onLogin={(role) => void login(role)} />;
  }

  return <AppShell />;
}
