import * as React from "react";

export function Funnel(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M22 3H2l8 9v5l4 2v-7l8-9z" />
    </svg>
  );
}

export default Funnel;
