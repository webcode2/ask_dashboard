"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className, width = 80, height = 80 }: LogoProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLogo = mounted && resolvedTheme === "dark" 
    ? "/imgs/logo2_transparent.png" 
    : "/imgs/logo_transparent.png";

  return (
    <span className={cn("flex items-center justify-center rounded-lg", className)}>
      <Image
        key={currentLogo}
        src={currentLogo}
        alt="ASK Logo"
        width={width}
        height={height}
        className="h-full w-full object-contain"
        priority
      />
    </span>
  );
}
