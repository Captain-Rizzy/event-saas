import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import BookingConfirmation from "./pages/BookingConfirmation";
import BookingLookup from "./pages/BookingLookup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEvent from "./pages/admin/AdminEvent";
import AdminTickets from "./pages/admin/AdminTickets";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminSponsorship from "./pages/admin/AdminSponsorship";
import AdminApplications from "./pages/admin/AdminApplications";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminSettings from "./pages/admin/AdminSettings";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/booking-lookup" component={BookingLookup} />
      <Route path="/booking/:code" component={BookingConfirmation} />

      {/* Admin routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/event" component={AdminEvent} />
      <Route path="/admin/tickets" component={AdminTickets} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/sponsorship" component={AdminSponsorship} />
      <Route path="/admin/applications" component={AdminApplications} />
      <Route path="/admin/gallery" component={AdminGallery} />
      <Route path="/admin/contacts" component={AdminContacts} />
      <Route path="/admin/settings" component={AdminSettings} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
