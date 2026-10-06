"use client";

import React from "react";
import { RepresentativeDialog, type RepresentativeDialogProps } from "./RepresentativeDialog";

export interface RepresentativeDrawerProps extends Omit<RepresentativeDialogProps, "initialMode"> {
  initialMode?: "view" | "edit" | "create";
}

export const RepresentativeDrawer: React.FC<RepresentativeDrawerProps> = (props) => {
  return <RepresentativeDialog {...props} />;
};
