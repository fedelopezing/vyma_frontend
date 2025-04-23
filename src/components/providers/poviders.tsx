"use client";

import "react-toastify/dist/ReactToastify.css";
import {BreadcrumbProvider} from "@/contexts/breadcrumb-context";
import {ThemeProvider} from "next-themes";
import {ToastContainer} from "react-toastify";
import {QueryClientProvider, QueryClient} from "@tanstack/react-query";

export const Providers = ({children}: { children: React.ReactNode }) => {
  const queryClient = new QueryClient();

  return (
      <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
      >
        <BreadcrumbProvider>
          <QueryClientProvider client={queryClient}>
            {children}
            <ToastContainer
              position="top-right"
              autoClose={3500}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
            />
          </QueryClientProvider>
        </BreadcrumbProvider>
      </ThemeProvider>
  );
};
