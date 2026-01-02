import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Programs from "@/pages/Programs";
import Volunteering from "@/pages/Volunteering";
import TestPrep from "@/pages/TestPrep";
import Counseling from "@/pages/Counseling";
import SuggestProgram from "@/pages/SuggestProgram";
import NotFound from "@/pages/not-found";
import Footer from "@/components/Footer";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/summer-programs" component={Programs} />
      <Route path="/volunteering" component={Volunteering} />
      <Route path="/test-prep" component={TestPrep} />
      <Route path="/suggest" component={SuggestProgram} />
      <Route path="/counseling" component={Counseling} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <Footer />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
