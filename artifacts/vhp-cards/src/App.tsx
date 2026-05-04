import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import VerifyPage from "@/pages/verify";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminMemberNew from "@/pages/admin/member-new";
import AdminMemberDetail from "@/pages/admin/member-detail";
import vhpLogoPath from "@assets/images_(6)_(5)_1777890316556.jpeg";
import bajrangLogoPath from "@assets/images_(6)_(6)_1777890214847.jpeg";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <header className="bg-primary text-primary-foreground shadow-md border-b-4 border-secondary sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <img src={vhpLogoPath} alt="VHP Logo" className="h-10 w-10 object-contain bg-white rounded-full p-1" />
            <div>
              <h1 className="font-bold text-lg leading-tight">Admin Dashboard</h1>
              <p className="text-xs text-primary-foreground/80 font-medium">VHP Bajrang Dal Khand Taradehi</p>
            </div>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className={`text-sm font-medium hover:underline ${location === '/admin' ? 'underline' : ''}`}>Dashboard</Link>
            <Link href="/admin/members/new" className={`text-sm font-medium hover:underline ${location === '/admin/members/new' ? 'underline' : ''}`}>Add Member</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={VerifyPage} />
      <Route path="/admin">
        {() => (
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/members/new">
         {() => (
          <AdminLayout>
            <AdminMemberNew />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/members/:id">
         {(params) => (
          <AdminLayout>
            <AdminMemberDetail params={params} />
          </AdminLayout>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
