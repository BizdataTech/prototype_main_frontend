import AuthShell from "../components/AuthShell";
import SignInForm from "./SignInForm";

const SignIn = () => {
  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to your Fortune account"
    >
      <SignInForm />
    </AuthShell>
  );
};
export default SignIn;
