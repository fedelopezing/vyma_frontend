"use client";

import "react-toastify/dist/ReactToastify.css";
import {BreadcrumbProvider} from "@/contexts/breadcrumb-context";
import {ThemeProvider} from "next-themes";
import {ToastContainer} from "react-toastify";

export const Providers = ({children}: { children: React.ReactNode }) => {
  return (
      <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
      >
        <BreadcrumbProvider>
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
        </BreadcrumbProvider>
      </ThemeProvider>
  );
};
