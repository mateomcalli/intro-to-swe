"use client";

import { useState, useRef, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/button";

const LoginPage = () => {
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);
    const [status, setStatus] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const formRef = useRef<HTMLFormElement | null>(null);

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const formData = new FormData(form);

        setSubmitting(true);
        setStatus(null);

        try {
          if(isLogin) { 
            await axios.post("/api/login", {
                  username: formData.get("username"),
                  password: formData.get("password"),
              });
              setStatus("Logged in successfully!");
              formRef.current?.reset()
              setTimeout(() => {router.push("/"); router.refresh();}, 500)
          }else{
            await axios.post("/api/users", {
                  username: formData.get("username"),
                  password: formData.get("password"),
            });
            formRef.current?.reset();
            setIsLogin(true);
            setStatus("Account created successfully! Please log in.");
          }
        }

        catch (err) {
            if(axios.isAxiosError(err)) {
              setStatus(err.response?.data?.error || err.message);
            } else{
              setStatus("Something went wrong");
            }
            formRef.current?.reset();
        } finally {
            setSubmitting(false);
        }
    };

    let heading;
    let buttonText;
    let passwordAutoComplete;
    if (isLogin) {
        heading = "Login";
        buttonText = "Login";
        passwordAutoComplete = "current-password";
    } else {
        heading = "Sign up";
        buttonText = "Create account";
        passwordAutoComplete = "new-password";
    }

  return (
    <div className="p-8 mx-auto mt-16 border border-stage-border flex w-full max-w-md flex-col rounded-xl bg-stage-surface text-stage-text shadow-lg">
      <div className="mb-4 flex gap-2">
        <Button type="button" disabled={submitting} 
            className="flex-1 px-3 py-2"
            onClick={() => {setIsLogin(true); setStatus(null)}}>
          Login
        </Button>
        <Button type="button" disabled={submitting} 
            className="flex-1 px-3 py-2"
            onClick={() => {setIsLogin(false); setStatus(null)}}>
          Sign Up
        </Button>
      </div>
      <h1 className="mb-6 text-center text-lg">
        {heading}
      </h1>

      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          name="username"
          type="text"
          placeholder="Username"
          required
          autoComplete="username"
          className="rounded-lg border border-stage-border bg-stage-surface-hi px-3 py-2 text-stage-text placeholder:text-stage-muted outline-none focus:border-stage-gold"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          autoComplete={passwordAutoComplete}
          className="rounded-lg border border-stage-border bg-stage-surface-hi px-3 py-2 text-stage-text placeholder:text-stage-muted outline-none focus:border-stage-gold"
        />
        <Button type="submit" disabled={submitting} 
          className="px-3 py-2">
          {submitting ? "Submitting..." : buttonText}
        </Button>
      </form>

      {status && <p className="mt-4 text-center text-sm">{status}</p>}
    </div>
  );
};

export default LoginPage;
