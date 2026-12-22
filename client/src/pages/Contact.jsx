import { useState } from "react";
import { Mail, MapPin, Phone, Send, Loader2 } from "lucide-react";
import { api } from "../api/client";
import { isValidEmail } from "../utils/validate";
import { useToast } from "../context/ToastContext";
import { FormError } from "../components/States";
import { Field } from "../components/ui";

const empty = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Please enter your name (at least 2 characters).");
    if (!isValidEmail(form.email)) return setError("Please enter a valid email address.");
    if (form.message.trim().length < 10) return setError("Message must be at least 10 characters.");
    setBusy(true);
    try {
      const r = await api.contact(form);
      toast.success(r.message);
      setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const info = [
    { icon: Mail, label: "Email", value: "aanchalv201@gmail.com" },
    { icon: Phone, label: "Phone", value: "+91 987761872" },
    { icon: MapPin, label: "Location", value: "India" },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 py-16 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="container-x relative">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">
            Contact us
          </h1>
          <p className="mt-3 max-w-xl text-navy-300">
            Questions about a course, payment or your account? Send us a message
            and we will get back to you.
          </p>
        </div>
      </section>

      <section className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {info.map(({ icon: Icon, label, value }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-navy-400">
                  {label}
                </p>
                <p className="font-bold text-navy-900">{value}</p>
              </div>
            </div>
          ))}
          <p className="text-xs text-navy-400">
            For course and account support, contact Aanchal Verma.
          </p>
        </div>

        <form onSubmit={submit} noValidate className="card space-y-5 p-6 sm:p-8">
          <FormError message={error} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name">
              <input
                required
                minLength={2}
                value={form.name}
                onChange={set("name")}
                className="input"
                placeholder="Full name"
              />
            </Field>
            <Field label="Email">
              <input
                required
                type="email"
                value={form.email}
                onChange={set("email")}
                className="input"
                placeholder="you@example.com"
              />
            </Field>
          </div>
          <Field label="Subject">
            <input
              value={form.subject}
              onChange={set("subject")}
              className="input"
              placeholder="How can we help?"
            />
          </Field>
          <Field label="Message">
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.message}
              onChange={set("message")}
              className="input resize-y"
              placeholder="Write your message (at least 10 characters)…"
            />
          </Field>
          <button disabled={busy} className="btn-primary !px-7 !py-3">
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="h-4 w-4" /> Send message
              </>
            )}
          </button>
        </form>
      </section>
    </>
  );
}
