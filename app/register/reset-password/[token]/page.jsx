import AuthShell from "../../components/AuthShell";
import ResetPasswordForm from "./ResetPasswordForm";

const ResetPassword = () => {
  return (
    <AuthShell
      title="Reset Password"
      subtitle="Choose a strong new password for your Fortune account"
    >
      <ResetPasswordForm />
    </AuthShell>
  );
};

export default ResetPassword;
