"use client";

import { useState } from "react";
import type {
  PaginatedPayrollParametersResponse,
  PayrollParameterType,
} from "@/@core";
import { usePayrollParameters } from "./use-payroll-parameters";

interface UsePayrollTableProps {
  initialParameters: PaginatedPayrollParametersResponse;
}

export function usePayrollTable({ initialParameters }: UsePayrollTableProps) {
  const [page, setPage] = useState(1);
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filters = {
    page,
    limit: 10,
    ...(selectedType !== "ALL"
      ? { parameterType: selectedType as PayrollParameterType }
      : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
  };

  const { data, refetch } = usePayrollParameters(filters, initialParameters);

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
    setPage(1);
  };

  const handleDateFromChange = (value: string) => {
    setDateFrom(value);
    setPage(1);
  };

  const handleDateToChange = (value: string) => {
    setDateTo(value);
    setPage(1);
  };

  const parameters = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10) || 1;

  return {
    page,
    setPage,
    selectedType,
    dateFrom,
    dateTo,
    dialogOpen,
    setDialogOpen,
    parameters,
    total,
    totalPages,
    refetch,
    handleTypeChange,
    handleDateFromChange,
    handleDateToChange,
  };
}
