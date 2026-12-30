import { SignInForm } from "@/components/signin-form";
import { VendorAuthFrame } from "@/components/vendor-auth-frame";

export default function VendorSignInPage() {
  return (
    <VendorAuthFrame>
      <SignInForm vendorOnly />
    </VendorAuthFrame>
  );
}
