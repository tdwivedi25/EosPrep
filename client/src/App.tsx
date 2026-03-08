import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Programs from "@/pages/Programs";
import Volunteering from "@/pages/Volunteering";
import TestPrep from "@/pages/TestPrep";
import Counseling from "@/pages/Counseling";
import SuggestProgram from "@/pages/SuggestProgram";
import NotFound from "@/pages/not-found";
import Footer from "@/components/Footer";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

function Router() {
  const [location] = useLocation();
  const reduceMotion = useReducedMotion();

  const initial = reduceMotion ? { opacity: 1, x: 0 } : { opacity: 1, x: 12 };
  // Keep the exiting page stationary so only the new page slides in (prevents double-slide)
  const exit = { opacity: 1, x: 0 };
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        initial={initial}
        animate={{ opacity: 1, x: 0 }}
        exit={exit}
        transition={transition}
      >
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/about" component={About} />
          <Route path="/contact" component={Contact} />
          <Route path="/summer-programs" component={Programs} />
          <Route path="/volunteering" component={Volunteering} />
          <Route path="/test-prep" component={TestPrep} />
          <Route path="/suggest" component={SuggestProgram} />
          <Route path="/counseling" component={Counseling} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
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
