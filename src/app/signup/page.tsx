"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LocationConsent } from "@/components/LocationConsent";
import { isLocationDeniedError, requestPreciseLocation, type DeviceLocation } from "@/lib/location-client";

const countries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia",
  "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
];

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", country: "", password: "", confirm: "" });
  const [askLocation, setAskLocation] = useState(false);
  const [locBusy, setLocBusy] = useState(false);
  const [locError, setLocError] = useState("");

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function signupWithLocation(location: DeviceLocation) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        country: form.country,
        password: form.password,
        location,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not create account");
      setAskLocation(false);
      setLoading(false);
      return;
    }
    const verificationEmail = data.email || form.email.trim().toLowerCase();
    router.push(`/verify-email?email=${encodeURIComponent(verificationEmail)}`);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    setLocError("");
    setAskLocation(true);
  }

  async function allowLocation() {
    setLocBusy(true);
    setLocError("");
    setLoading(true);
    try {
      const location = await requestPreciseLocation();
      await signupWithLocation(location);
    } catch (err) {
      if (isLocationDeniedError(err)) {
        router.replace("/access-denied");
        return;
      }
      setLocError("Could not read your precise location. Allow location to continue.");
      setLocBusy(false);
      setLoading(false);
    }
  }

  function denyLocation() {
    router.replace("/access-denied");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative">
      <LocationConsent
        open={askLocation}
        busy={locBusy}
        error={locError}
        title="Allow location to create your account"
        onAllow={allowLocation}
        onDeny={denyLocation}
      />
      <div className="absolute top-5 right-5"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-7"><Link href="/"><Logo /></Link></div>
        <div className="bg-card border border-card-border rounded-2xl p-7 shadow-xl shadow-black/5">
          <h1 className="text-2xl font-semibold text-center mb-1">Create your account</h1>
          <p className="text-muted text-sm text-center mb-6">Create your secure TrustPoint account.</p>
          {error && <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</div>}
          <form onSubmit={submit} className="space-y-3.5">
            {[["fullName", "Full name", "text"], ["email", "Email address", "email"], ["phone", "Phone number", "tel"]].map(([name, label, type]) => (
              <div key={name}><label className="block text-xs text-muted mb-1.5">{label}</label><input required name={name} type={type} value={form[name as keyof typeof form]} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>
            ))}
            <div><label className="block text-xs text-muted mb-1.5">Country</label><select required name="country" value={form.country} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent"><option value="" disabled>Select your country</option>{countries.map((country) => <option key={country} value={country}>{country}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs text-muted mb-1.5">Password</label><input required minLength={8} name="password" type="password" value={form.password} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>
              <div><label className="block text-xs text-muted mb-1.5">Confirm password</label><input required name="confirm" type="password" value={form.confirm} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-muted"><input type="checkbox" required className="mt-1" />I agree to the Terms of Service and Privacy Policy.</label>
            <p className="text-[11px] leading-relaxed text-muted">Precise location is required. You will be asked to allow location before the account is created.</p>
            <button disabled={loading} className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl">{loading ? "Sending verification code…" : "Create account"}</button>
          </form>
          <p className="text-center text-sm text-muted mt-5">Already have an account? <Link href="/login" className="text-accent hover:underline">Log in</Link></p>
        </div>
      </div>
    </div>
  );
}
