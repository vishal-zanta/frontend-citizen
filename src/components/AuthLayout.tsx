import React from "react";

interface AuthLayoutProps {
  icon?: React.ComponentType<any>;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  isLightOnly?: boolean;
}

export default function AuthLayout({
  title,
  subtitle,
  footer,
  children,
  isLightOnly = false,
}: AuthLayoutProps) {
  return (
    <div
      className={`${isLightOnly ? "light-only " : ""}w-full flex items-center justify-center p-3 sm:p-6`}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          {/* <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary mb-3">
            <Icon className="w-6 h-6 text-primary-foreground" aria-hidden="true" />
          </div> */}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground capitalize">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1.5 capitalize">{subtitle}</p>
          )}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-4 sm:p-6">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">
            {footer}
          </p>
        )}
      </div>
    </div>
  );
}
