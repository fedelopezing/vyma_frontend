"use client";

import { Breadcrumb, BreadcrumbItem, BreadcrumbList } from "@/components/ui/breadcrumb";
import { useBreadcrumb } from "@/contexts/breadcrumb-context";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

const HeaderBreadcrumb = () => {
  const { items } = useBreadcrumb();

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, index) => (
          <BreadcrumbItem key={index}>
            <Link className="text-white" href={item.url ?? ""}>
              {item.title}
            </Link>
            {index < items.length - 1 && <ChevronRight size={16} />}
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default HeaderBreadcrumb;
