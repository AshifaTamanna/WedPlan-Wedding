"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function SignInBackButton() {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push("/");
  }

  return (
    <button
      aria-label="Go back"
      className="signin-back-button"
      onClick={handleBack}
      title="Go back"
      type="button"
    >
      <ArrowLeft aria-hidden="true" size={17} />
    </button>
  );
}
