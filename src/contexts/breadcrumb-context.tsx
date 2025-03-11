"use client";
import { createContext, useContext, useState } from 'react';

type BreadcrumbItem = { title: string; url?: string };

const BreadcrumbContext = createContext<{
  items: BreadcrumbItem[];
  setItems: (items: BreadcrumbItem[]) => void;
}>({ items: [], setItems: () => {} });

export const useBreadcrumb = () => useContext(BreadcrumbContext);

export const BreadcrumbProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<BreadcrumbItem[]>([]);
  return (
      <BreadcrumbContext.Provider value={{ items, setItems }}>
        {children}
      </BreadcrumbContext.Provider>
  );
};