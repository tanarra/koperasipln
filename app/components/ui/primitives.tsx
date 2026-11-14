import * as React from "react";
export function Button({ className = "", variant = "default", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "default" | "outline" | "ghost" | "destructive";
}) { return <button className={`ui-button ui-button-${variant} ${className}`} {...props}/>; }
export function Card({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div className={`ui-card ${className}`} {...props}/>; }
export function Input({ className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement>) { return <input className={`ui-input ${className}`} {...props}/>; }
export function Badge({ className = "", ...props }: React.HTMLAttributes<HTMLSpanElement>) { return <span className={`ui-badge ${className}`} {...props}/>; }
export function Skeleton({ className = "" }: {
    className?: string;
}) { return <div aria-hidden="true" className={`skeleton ${className}`}/>; }
