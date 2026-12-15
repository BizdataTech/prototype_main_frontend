import Link from "next/link";

const AuthShell = ({ title, subtitle, children }) => {
  return (
    <section
      aria-labelledby="auth-heading"
      className="auth-page-enter relative mx-auto grid w-full max-w-[1180px] overflow-hidden rounded-[2.4rem] border border-white/70 bg-white/70 shadow-[0_24px_80px_rgba(52,70,112,0.18)] backdrop-blur-xl lg:grid-cols-[0.85fr_1.15fr]"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-[#dce9ff] via-[#e7e1ff] to-[#cfdcff] p-7 sm:p-10 lg:flex lg:min-h-[680px] lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/45 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#9bb8ff]/35 blur-3xl" />

        <Link
          href="/"
          aria-label="Fortune home"
          className="relative z-10 inline-flex items-center gap-3"
        >
          <span className="grid h-12 w-12 place-items-center rounded-[1.2rem] bg-[#151515] text-[2.2rem] font-black text-white shadow-lg">
            F
          </span>
          <span>
            <span className="block text-[2.2rem] font-black tracking-[0.16em] text-[#171717]">
              FORTUNE
            </span>
            <span className="block text-[1.05rem] font-semibold uppercase tracking-[0.22em] text-slate-600">
              Building Materials
            </span>
          </span>
        </Link>

        <div className="relative z-10 hidden lg:block">
          <p className="mb-4 text-[1.3rem] font-bold uppercase tracking-[0.22em] text-[#4d5d83]">
            Your account, your way
          </p>
          <h2 className="max-w-md text-[4.2rem] font-semibold leading-[1.08] tracking-tight text-[#1d2435]">
            Premium materials,
            <br />
            effortless shopping.
          </h2>
          <p className="mt-6 max-w-md text-[1.7rem] leading-8 text-slate-600">
            Manage your orders, saved addresses and checkout details in one
            secure place.
          </p>
        </div>

        <div className="relative z-10 mt-8 hidden items-center gap-6 text-[1.25rem] font-medium text-slate-600 lg:flex">
          <span>Secure account</span>
          <span className="h-1 w-1 rounded-full bg-slate-400" />
          <span>Fast checkout</span>
        </div>
      </div>

      <div className="flex items-center bg-white/90 px-6 py-8 sm:px-10 sm:py-12 lg:px-14">
        <div className="mx-auto w-full max-w-[52rem]">
          <div className="mb-8">
            <p className="mb-3 text-[1.25rem] font-bold uppercase tracking-[0.2em] text-[#65739a]">
              Fortune account
            </p>
            <h1
              id="auth-heading"
              className="text-[3.2rem] font-semibold tracking-tight text-[#171717] sm:text-[3.8rem]"
            >
              {title}
            </h1>
            <p className="mt-3 text-[1.55rem] leading-7 text-slate-500">
              {subtitle}
            </p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
};

export default AuthShell;
