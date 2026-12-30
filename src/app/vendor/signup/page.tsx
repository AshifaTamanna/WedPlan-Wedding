import { SignUpForm } from "@/components/signup-form";
import { VendorAuthFrame } from "@/components/vendor-auth-frame";

export default function VendorSignUpPage() {
  return (
    <VendorAuthFrame>
      <SignUpForm vendorOnly />
    </VendorAuthFrame>
  );
}
