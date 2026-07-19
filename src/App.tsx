import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Landing from "./pages/Landing.tsx";
import Landing2 from "./pages/Landing2.tsx";
import Landing3 from "./pages/Landing3.tsx";
import Landing3_1 from "./pages/Landing3_1.tsx";
import Brochure1 from "./pages/Brochure1.tsx";
import Landing4 from "./pages/Landing4.tsx";
import Gracias from "./pages/Gracias.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/landing2" element={<Landing2 />} />
          <Route path="/landing3" element={<Landing3 />} />
          <Route path="/brochureinteractivo" element={<Landing3_1 />} />
          <Route path="/brochureinteractivo1" element={<Brochure1 />} />
          <Route path="/landing3-1" element={<Navigate to="/brochureinteractivo" replace />} />
          <Route path="/landing4" element={<Landing4 />} />
          <Route path="/landing/gracias" element={<Gracias />} />
          <Route path="/gracias" element={<Gracias />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
