import React from "react";

// Hand-drawn style downward-right arrow for "SOMEWHAT RELATIVE"
export function BlimpArrow({
  className = "w-10 h-10 inline-block text-[#EA0F32]",
}: {
  className?: string;
}) {
  return (
    <svg
      width="40"
      height="40"
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12 12L52 52M52 52H22M52 52V22"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="square"
      />
    </svg>
  );
}
