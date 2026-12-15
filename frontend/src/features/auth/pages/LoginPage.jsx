import { Navigate } from "react-router-dom";
import { Show, SignIn, SignUp } from "@clerk/react";
import Logo from "@/components/ui/Logo";
import { APP_NAME } from "@/constants";

export default function LoginPage({ mode }) {
  return (
    <>
      <Show when="signed-in"><Navigate to="/diary" replace /></Show>
      <Show when="signed-out">
        <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12" data-testid="login-page">
          <div className="animate-fade-up mb-8 flex flex-col items-center text-center">
            <span className="glass flex h-16 w-16 items-center justify-center rounded-full" data-testid="login-icon">
              <Logo className="h-8 w-8 text-brand-gold" />
            </span>
            <h1 className="mt-6 text-3xl font-light tracking-tight sm:text-4xl" data-testid="login-heading">
              Welcome to {APP_NAME}
            </h1>
            <p className="mt-2 text-sm text-text-secondary">Sign in or sign up below</p>
          </div>
          <div className="animate-fade-up" style={{ animationDelay: "80ms" }}>
            {mode === "sign-up" ? (
              <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
            ) : (
              <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
            )}
          </div>
        </main>
      </Show>
    </>
  );
}
