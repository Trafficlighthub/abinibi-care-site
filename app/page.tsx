"use client";

import React, { useState } from "react";

// === CONFIG: SET THESE ===
const ZOOM_URL = "https://zoom.us/j/your_zoom_meeting_id";
const GOOGLE_MEET_URL = ""; // e.g. "https://meet.google.com/your-meet-code" or leave empty
const BUSINESS_EMAIL = "consult@abinibicare.com.au";

// Utility: simple scroll
const scrollToSection = (id: string) => {
  if (typeof document !== "undefined") {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }
};

// Utility: pad 2-digit
const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

// Build ICS file content (very simple, 30-minute meeting)
function buildICS({
  name,
  email,
  date,
  time,
  meetingUrl,
}: {
  name: string;
  email: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
  meetingUrl: string;
}) {
  const [year, month, day] = date.split("-").map((v) => parseInt(v, 10));
  const [hour, minute] = time.split(":").map((v) => parseInt(v, 10));

  const start = new Date(year, month - 1, day, hour, minute);
  const end = new Date(start.getTime() + 30 * 60 * 1000); // +30 mins

  const toICSDateTime = (d: Date) => {
    return (
      d.getUTCFullYear().toString() +
      pad2(d.getUTCMonth() + 1) +
      pad2(d.getUTCDate()) +
      "T" +
      pad2(d.getUTCHours()) +
      pad2(d.getUTCMinutes()) +
      pad2(d.getUTCSeconds()) +
      "Z"
    );
  };

  const dtStart = toICSDateTime(start);
  const dtEnd = toICSDateTime(end);
  const dtStamp = toICSDateTime(new Date());
  const uid = `${dtStamp}-${email}-abinibi-care`;

  const summary = "Consultation with Abinibi Care Pty Ltd";
  const description = `Online consultation with Abinibi Care Pty Ltd.

Client: ${name} (${email})
Join link: ${meetingUrl}`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abinibi Care Pty Ltd//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return ics;
}

// Download ICS file
function downloadICS(content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "abinibi-care-consultation.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Booking Form Component
const BookingForm: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [meetingType, setMeetingType] = useState<"zoom" | "meet">("zoom");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [meetingUrl, setMeetingUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name || !email || !date || !time) {
      setError("Please fill in all required fields.");
      return;
    }

    let url = ZOOM_URL;
    if (meetingType === "meet" && GOOGLE_MEET_URL) {
      url = GOOGLE_MEET_URL;
    }
    setMeetingUrl(url);

    const ics = buildICS({ name, email, date, time, meetingUrl: url });
    downloadICS(ics);
    setSuccess(true);
  };

  const emailBody = encodeURIComponent(
    `New consultation booking for Abinibi Care Pty Ltd:

Name: ${name || "..."}
Email: ${email || "..."}
Preferred Date: ${date || "..."}
Preferred Time: ${time || "..."}
Meeting Type: ${meetingType === "zoom" ? "Zoom" : "Google Meet"}
Meeting Link: ${
      meetingUrl || (meetingType === "zoom" ? ZOOM_URL : GOOGLE_MEET_URL || "")
    }

Please confirm this booking and send any additional information to the client.`
  );

  const mailtoLink = `mailto:${BUSINESS_EMAIL}?subject=New%20Consultation%20Booking&body=${emailBody}`;

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Name*
            </label>
            <input
              type="text"
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Email Address*
            </label>
            <input
              type="email"
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Date*
            </label>
            <input
              type="date"
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Time (Adelaide time)*
            </label>
            <select
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            >
              <option value="">Select time</option>
              <option value="09:00">9:00 am</option>
              <option value="10:00">10:00 am</option>
              <option value="11:00">11:00 am</option>
              <option value="13:00">1:00 pm</option>
              <option value="14:00">2:00 pm</option>
              <option value="15:00">3:00 pm</option>
              <option value="16:00">4:00 pm</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Meeting Type*
            </label>
            <select
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              value={meetingType}
              onChange={(e) =>
                setMeetingType(e.target.value === "zoom" ? "zoom" : "meet")
              }
            >
              <option value="zoom">Zoom</option>
              <option value="meet" disabled={!GOOGLE_MEET_URL}>
                Google Meet {GOOGLE_MEET_URL ? "" : "(configure link first)"}
              </option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-xs md:text-sm text-white"
        >
          Confirm Booking & Download Calendar Invite
        </button>

        {error && (
          <p className="text-xs text-red-600 mt-1" role="alert">
            {error}
          </p>
        )}
      </form>

      {success && (
        <div className="border border-emerald-200 bg-emerald-50 rounded-md p-3 text-xs md:text-sm text-emerald-800 space-y-2">
          <p className="font-semibold">Booking drafted successfully ✅</p>
          <p>
            We’ve downloaded a calendar invite (.ics) for your chosen date and time.
            Please add it to your calendar.
          </p>
          <p>
            Your meeting link:{" "}
            <a
              href={meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="underline font-medium"
            >
              {meetingUrl}
            </a>
          </p>
          <p>
            To notify Abinibi Care and confirm your booking, click the button below.
            It will open your email with all details filled in:
          </p>
          <a
            href={mailtoLink}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-600 px-3 py-1.5 text-xs md:text-sm text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
          >
            Send Booking Email to Abinibi Care
          </a>
        </div>
      )}
    </div>
  );
};

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <button
            onClick={() => scrollToSection("top")}
            className="flex items-center gap-2"
          >
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-amber-400 via-emerald-500 to-slate-900" />
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-900">
                Abinibi Care
              </div>
              <div className="text-[11px] text-slate-500">Consulting Group</div>
            </div>
          </button>

          <nav className="hidden md:flex gap-5 text-xs font-medium text-slate-600">
            <button
              onClick={() => scrollToSection("services")}
              className="hover:text-slate-900"
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection("ndis")}
              className="hover:text-slate-900"
            >
              NDIS Consultancy
            </button>
            <button
              onClick={() => scrollToSection("group")}
              className="hover:text-slate-900"
            >
              Our Group
            </button>
            <button
              onClick={() => scrollToSection("booking")}
              className="hover:text-slate-900"
            >
              Book a Consultation
            </button>
            <button
              onClick={() => scrollToSection("contact")}
              className="hover:text-slate-900"
            >
              Contact
            </button>
          </nav>

          <button
            onClick={() => scrollToSection("booking")}
            className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-xs md:text-sm text-white shadow-sm"
          >
            Book a Free Call <span>→</span>
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main id="top" className="max-w-6xl mx-auto px-4 pb-12">
        {/* HERO */}
        <section className="grid md:grid-cols-[3fr,2fr] gap-8 py-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] text-emerald-700 mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Business & Project Consulting Specialists
            </div>

            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-4 leading-tight">
              World-class project and NDIS consulting
              <span className="block text-slate-700">
                built on professionalism and integrity.
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-600 mb-5 max-w-xl">
              Abinibi Care Pty Ltd helps organisations across Australia strengthen
              cost control, streamline finance processes and stay NDIS-compliant –
              with clear reporting, simple systems and honest advice.
            </p>

            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => scrollToSection("booking")}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-4 py-2 text-xs md:text-sm text-white"
              >
                Book a Consultation <span>→</span>
              </button>
              <button
                onClick={() => scrollToSection("services")}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs md:text-sm text-slate-700 hover:border-slate-900"
              >
                View Services
              </button>
            </div>

            <div className="flex flex-wrap gap-6 text-[11px] md:text-xs text-slate-600">
              <div>
                <div className="text-sm font-semibold text-slate-900">15+ years</div>
                Finance, NDIS & project experience
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">CPA & PMP</div>
                Qualified project and finance leadership
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Multi-sector</div>
                NDIS, health, construction & community
              </div>
            </div>
          </div>

          <aside className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 text-xs md:text-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-2">
              What we specialise in
            </h2>
            <div className="flex flex-wrap gap-1 mb-3">
              {[
                "Cost control",
                "Project budgeting",
                "Business reorganisation",
                "NDIS consultancy",
                "AP/AR processes",
                "Reconciliations",
              ].map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-slate-600 mb-3">
              Simple, efficient and compliant systems that keep your business on
              top of cashflow, obligations and growth.
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-1">
              <li>Clear, executive-ready reports</li>
              <li>Audit-ready documentation</li>
              <li>Practical implementation support</li>
            </ul>
          </aside>
        </section>

        {/* SERVICES */}
        <section id="services" className="py-8">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
            Services
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-5 max-w-2xl">
            We combine project controls, finance and NDIS knowledge to build
            practical, robust solutions that fit how your organisation actually
            works.
          </p>

          <div className="grid gap-4 md:grid-cols-3 text-xs md:text-sm">
            {[
              {
                badge: "Projects",
                title: "Project Cost Control & Financial Governance",
                body: "Keep projects on time, on budget and fully transparent.",
                points: [
                  "Cost planning & forecasting",
                  "Variance & performance reporting",
                  "Earned value management (EVM)",
                  "Project financial risk assessment",
                ],
              },
              {
                badge: "Projects",
                title: "Project Budgeting & Tracking",
                body: "Set up clear budgets and track them with confidence.",
                points: [
                  "Baseline budgets & cost drivers",
                  "Cashflow management",
                  "Monthly dashboard reporting",
                  "Vendor & contractor alignment",
                ],
              },
              {
                badge: "Strategy",
                title: "Business Reorganisation & Process Improvement",
                body: "Reshape how your organisation runs to support growth.",
                points: [
                  "Business process review",
                  "Workflow redesign & documentation",
                  "Internal controls & governance",
                  "Performance management structures",
                ],
              },
              {
                badge: "NDIS",
                title: "NDIS Consultancy",
                body: "Support for NDIS providers to stay compliant and sustainable.",
                points: [
                  "Registration & audit readiness",
                  "Policies, procedures & standards",
                  "Incident & risk management systems",
                  "Financial sustainability & pricing",
                ],
              },
              {
                badge: "Finance",
                title: "Accounts Payable & Receivable",
                body: "Clean, efficient AP/AR processes that support cashflow.",
                points: [
                  "Invoice processing & automation",
                  "Supplier & debtor reconciliation",
                  "Aged receivables analysis",
                  "Credit control frameworks",
                ],
              },
              {
                badge: "Finance",
                title: "Reconciliations & Financial Clean-Up",
                body: "Get your books accurate, tidy and decision-ready.",
                points: [
                  "Bank, payroll & ledger reconciliations",
                  "Balance sheet clean-up",
                  "Transaction audits",
                  "Month-end & year-end support",
                ],
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col"
              >
                <span className="inline-block text-[10px] rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 mb-1">
                  {card.badge}
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  {card.title}
                </h3>
                <p className="text-slate-600 mb-2">{card.body}</p>
                <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                  {card.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* NDIS SECTION */}
        <section id="ndis" className="py-8">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
            NDIS Consultancy & Advisory
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-5 max-w-2xl">
            We support NDIS providers across Australia to build systems that are
            compliant, practical and sustainable – from registration to ongoing
            audit-readiness.
          </p>

          <div className="grid gap-4 md:grid-cols-3 text-xs md:text-sm">
            {[
              {
                title: "Registration & Audit Readiness",
                points: [
                  "NDIS registration support",
                  "Gap analysis against Practice Standards",
                  "Evidence & documentation preparation",
                ],
              },
              {
                title: "Policy, Risk & Documentation",
                points: [
                  "Policies & procedures aligned to NDIS",
                  "Incident & risk management frameworks",
                  "Progress note & documentation training",
                ],
              },
              {
                title: "Financial & Operational Sustainability",
                points: [
                  "Pricing and service mix review",
                  "Costing & profitability checks",
                  "Workforce & compliance setup advice",
                ],
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white border border-slate-200 rounded-lg p-4"
              >
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  {card.title}
                </h3>
                <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                  {card.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* GROUP */}
        <section id="group" className="py-8">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
            Abinibi Care Consulting Group
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-5 max-w-2xl">
            The Abinibi Care structure is built to grow. This site can comfortably
            host multiple related businesses under one trusted umbrella while
            keeping the user experience simple and fast.
          </p>
          <div className="grid gap-4 md:grid-cols-3 text-xs md:text-sm">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                Abinibi Care Pty Ltd (Consulting)
              </h3>
              <p className="text-slate-600">
                Core consulting arm focusing on project cost control, NDIS advisory
                and financial process improvement.
              </p>
            </div>
            <div className="bg-white border border-dashed border-slate-300 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                Future Business #1
              </h3>
              <p className="text-slate-600">
                Placeholder for a related business such as NDIS support services,
                tech solutions or a training academy.
              </p>
            </div>
            <div className="bg-white border border-dashed border-slate-300 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                Future Business #2
              </h3>
              <p className="text-slate-600">
                Another slot for expansion – e.g. mental health platforms, staffing
                or specialised sector operations support.
              </p>
            </div>
          </div>
        </section>

        {/* BOOKING */}
        <section id="booking" className="py-8">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
            Book a Consultation
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-4 max-w-2xl">
            Select a preferred date and time, choose Zoom or Google Meet, and we’ll
            create a calendar invite for you. You can also send us the booking
            details in one click.
          </p>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <BookingForm />
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="py-8">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
            Contact Us
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-4">
            Prefer to reach out directly? We’re happy to talk through what you
            need before you book.
          </p>
          <div className="bg-white border border-slate-200 rounded-lg p-4 text-xs md:text-sm">
            <p className="font-semibold text-slate-900">Abinibi Care Pty Ltd</p>
            <p>Modbury, South Australia</p>
            <p className="mt-2">
              Email:{" "}
              <a
                href={`mailto:${BUSINESS_EMAIL}`}
                className="underline text-slate-900"
              >
                {BUSINESS_EMAIL}
              </a>
              <br />
              Phone:{" "}
              <a href="tel:+61477854439" className="underline text-slate-900">
                0477 854 439
              </a>
            </p>
            <p className="mt-2">
              Business Hours:
              <br />
              Monday – Friday: 9:00am – 5:00pm
              <br />
              Saturday: By appointment
              <br />
              Sunday: Closed
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div>© 2025 Abinibi Care Pty Ltd. All rights reserved.</div>
          <div>
            ABN: 35 682 539 608 ·{" "}
            <a href={`mailto:${BUSINESS_EMAIL}`} className="underline">
              {BUSINESS_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
