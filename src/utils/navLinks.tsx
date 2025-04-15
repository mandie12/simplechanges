"use client";

import { Activity } from "lucide-react";

export const ASSURE_SIDENAV_LINKS = [
  {
    label: "Assurance",
    path: "/sites",
    icon: <Activity className="w-6.5 h-6.5" />,
    activeURL: ["/sites", "/olts"],
  },
];

export const PLAN_SIDENAV_LINKS = [];

export const HEADER_NAV_LINKS = [
  {
    label: "Assure",
    path: "/",
    activeURL: ["/"],
  },
];
