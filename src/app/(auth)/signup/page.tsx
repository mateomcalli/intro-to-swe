"use client";

import { useState, useRef, type SubmitEvent, RefObject } from "react";
import axios from "axios";

const LoginPage = () => {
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
            await axios.post("/api/users", {
                username: formData.get("username"),
                password: formData.get("password"),
            });
            setStatus("Account successfully created!");
            formRef.current?.reset()
            setSubmitting(false)
        } 

        catch (err) {
            setStatus(axios.isAxiosError(err) ? err.message : "Something went wrong");
        }
    };

  return (
    <div className="p-8 m-auto border-1 border-gray-800 flex w-96 flex-col rounded-lg bg-[#1b2029] shadow-lg">
      <h1 className="mb-6 text-center text-lg">Sign up</h1>

      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          name="username"
          type="text"
          placeholder="Username"
          required
          autoComplete="username"
          className="rounded-lg border-1 border-gray-800 bg-white/5 px-3 py-2 outline-none focus:border-gray-600"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          autoComplete="new-password"
          className="rounded-lg border-1 border-gray-800 bg-white/5 px-3 py-2 outline-none focus:border-gray-600"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg border-1 border-gray-800 bg-green-900 px-3 py-2 font-medium shadow-lg hover:bg-green-500 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </form>

      {status && <p className="mt-4 text-center text-sm">{status}</p>}
    </div>
  );
};

export default LoginPage;
