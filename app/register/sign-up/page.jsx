import AuthShell from "../components/AuthShell";
import SignUpForm from "./SignUpForm";

const SignUp = () => {
  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Join Fortune for a faster, more personal shopping experience"
    >
      <SignUpForm />
    </AuthShell>
  );
};
export default SignUp;
