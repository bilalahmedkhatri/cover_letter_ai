"use client";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import DashboardSidebar from "./DashboardSidebar";
import DashboardAccount from "./DashboardAccount";
import "./dashboard-theme.css";

export default function DashboardShell({ children, workflows }: { children: React.ReactNode; workflows: string[] }) {
  return <SidebarProvider className="dashboard-theme"><DashboardSidebar/><SidebarInset className="dashboard-workspace min-w-0 p-0 md:ms-0"><DashboardAccount workflows={workflows}>{children}</DashboardAccount></SidebarInset></SidebarProvider>;
}
