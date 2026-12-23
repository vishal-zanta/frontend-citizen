import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  Navigate,
} from "react-router-dom";
import { ProfileProvider, useProfile } from "@/context/ProfileContext";
import ScrollToTop from "./components/ScrollToTop";
import { useEffect } from "react";

// Page imports
import PortalHome from "./pages/PortalHome";
import CitizenDashboard from "./pages/citizen/dashboard";
import RaiseComplaint from "./pages/citizen/raise-complaint";
import TrackComplaint from "./pages/citizen/track-complaint";
import CitizenFeedback from "./pages/citizen/citizen-feedback";
import CitizenSettings from "./pages/citizen/CitizenSettings";
import Login from "./pages/Login";
import PageNotFound from "./lib/PageNotFound";
import { getProfile } from "./api/auth.api";
import { saveVisitor } from "./api/global.api";
import SahyogLayout from "./pages/sahyog/layouts/SahyogLayout";
import SahyogHomePage from "./pages/sahyog/pages/homepage";

import FullScreenLoader from "./components/FullScreenLoader";
import LanguageContextProvider from "./context/LanguageContext";
import ThemeContextProvider from "./context/ThemeContext";
import AccessibilityProvider from "./context/AccessibilityContext";
import CompliantDetails from "./pages/citizen/complaint-details";
import Faq from "./pages/sahyog/pages/faq";
import SahyogPageVariant1 from "./pages/sahyog-variants/1";
import SahyogVariant2 from "./pages/sahyog-variants/2";
import SivirDates from "./pages/sahyog/pages/sivir-dates";
import SahyogNewLayout from "./pages/sahyog/layouts/SahyogNewLayout";

const RootLayout = () => {
  useEffect(() => {
    saveVisitor().catch(() => {
      // ignore silently
    });
  }, []);

  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
};

const AdminProtectedRoute = ({ children }) => {
  const { setProfile } = useProfile();
  const token =
    localStorage.getItem("usertoken") || sessionStorage.getItem("usertoken");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ["auth-profile"],
    queryFn: getProfile,
    retry: false,
  });

  useEffect(() => {
    if (isLoading || error || !data) return;
    setProfile(data?.data?.data);
  }, [isLoading, error, data, setProfile]);

  if (isLoading) {
    return <FullScreenLoader />;
  }

  if (error || !data) {
    localStorage.removeItem("usertoken");
    sessionStorage.removeItem("usertoken");
    return <Navigate to="/" replace state={{ redirect: false }} />;
  }

  return children;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      // {
      //   index: true,
      //   element: <Navigate to={"/sahyog"} replace />,
      // },
      {
        path: "/",
        element: <SahyogVariant2 />,
      },
      {
        path: "/sahyog",
        element: <SahyogNewLayout />,
        children: [
          {
            index: true,
            element: <Navigate to={"/"} replace />,
          },
        
          {
            path: "faq",
            element: <Faq />,
          },
          {
            path: "sivir-dates",
            element: <SivirDates />,
          },
        ],
      },
      {
        path: "sahyog-variant",
        element: <Outlet />,
        children: [
          {
            path: "1",
            element: <SahyogPageVariant1 />,
          },
          {
            path: "2",
            element: <SahyogLayout />,
            children: [
              {
                index: true,
                element: <SahyogHomePage />,
              },
            ],
          },
        ],
      },
      {
        path: "login",
        element: <PortalHome />,
      },
      {
        path: "citizen",
        element: (
          <AdminProtectedRoute>
            <Outlet />
          </AdminProtectedRoute>
        ),
        children: [
          {
            path: "",
            element: <CitizenDashboard />,
          },
          {
            path: "raise",
            element: <RaiseComplaint role="citizen" />,
          },
          {
            path: "track",
            element: <TrackComplaint role="citizen" />,
          },
          {
            path: "feedback",
            element: <CitizenFeedback />,
          },
          {
            path: "settings",
            element: <CitizenSettings />,
          },
        ],
      },
      {
        path: "complaint",
        element: <CompliantDetails />,
      },

      {
        path: "*",
        element: <PageNotFound />,
      },
    ],
  },
]);

function App() {
  return (
    <ThemeContextProvider>
      <AccessibilityProvider>
        <QueryClientProvider client={queryClientInstance}>
          <ProfileProvider>
            <LanguageContextProvider>
              <RouterProvider router={router} />
              {/* <Toaster /> */}
              <SonnerToaster position="top-center" richColors />
            </LanguageContextProvider>
          </ProfileProvider>
        </QueryClientProvider>
      </AccessibilityProvider>
    </ThemeContextProvider>
  );
}

export default App;
