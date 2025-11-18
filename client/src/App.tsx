import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import Inventory from "@/pages/Inventory";
import Purchasing from "@/pages/Purchasing";
import Concrete from "@/pages/Concrete";
import Fleet from "@/pages/Fleet";
import Reports from "@/pages/Reports";
import HR from "@/pages/HR";
import NotFound from "@/pages/not-found";
// Pointage pages
import MonthlyTimesheet from "@/pages/pointage/MonthlyTimesheet";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/projects" component={Projects} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/purchasing" component={Purchasing} />
        <Route path="/concrete" component={Concrete} />
        <Route path="/fleet" component={Fleet} />
        <Route path="/hr" component={HR} />
        <Route path="/reports" component={Reports} />
        {/* Pointage route */}
        <Route path="/hr/pointage" component={MonthlyTimesheet} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
