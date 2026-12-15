import AuthShell from "../components/AuthShell";
import ForgotPasswordForm from "./ForgotPasswordForm";

const ForgotPassword = () => {
  return (
    <AuthShell
      title="Forgot Password?"
      subtitle="Enter your email and we'll send you a secure reset link"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
};

export default ForgotPassword;
