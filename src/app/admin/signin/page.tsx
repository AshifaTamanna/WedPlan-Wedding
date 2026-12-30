import Link from "next/link";
import { SignInForm } from "@/components/signin-form";
import { SignInBackButton } from "@/components/signin-back-button";

export default function AdminSignInPage() {
  return (
    <main className="signin-page">
      <section aria-label="WedPlan administration" className="signin-story">
        <div className="signin-story-header">
          <SignInBackButton />
          <Link aria-label="WedPlan home" className="signin-brand" href="/">
            WedPlan
          </Link>
        </div>
        <div className="signin-story-copy">
          <h2>Platform Administration</h2>
          <p>Secure access for authorized WedPlan administrators.</p>
        </div>
      </section>
      <section aria-label="Administrator sign in" className="signin-panel">
        <SignInForm adminOnly />
      </section>
    </main>
  );
}
