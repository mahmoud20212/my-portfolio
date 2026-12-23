"use client";

import { FormEvent, useState } from "react";
import { LuBot, LuCode, LuVideo, LuEllipsis, LuCheck, LuLoaderCircle } from "react-icons/lu";
import { useLanguage } from "../Language";
import styles from "./contact.module.css";

const services = [
  { en: "AI & Automation", ar: "الذكاء الاصطناعي والأتمتة", icon: LuBot },
  { en: "Web Development", ar: "تطوير المواقع", icon: LuCode },
  { en: "Video Editing & AI Content", ar: "المونتاج وصناعة المحتوى", icon: LuVideo },
  { en: "Other", ar: "أخرى", icon: LuEllipsis },
];

export default function ContactForm() {
  const { ar } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selection, setSelection] = useState("");
  const language = ar ? "ar" : "en";
  const subject = services.find(service => service.en === selection)?.[language] ?? "";
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);


  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    setSent(false);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (ar ? "تعذر إرسال الرسالة." : "Could not send message."));
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setSelection("");
      setMessage("");
    } catch {
      setError(ar ? "حدث خطأ في الاتصال بالخادم." : "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {sent && (
        <div role="status" className={styles.success}>
          {ar
            ? "تم استلام رسالتك بنجاح. سأتواصل معك قريبًا!"
            : "Your message has been received. I’ll get back to you soon!"}
        </div>
      )}
      {error && <div role="alert" className={styles.error}>{error}</div>}

      <fieldset className={styles.services} disabled={submitting}>
        <legend>{ar ? "ما الخدمة التي تحتاجها؟" : "What do you need help with?"}</legend>
        <div>
          {services.map(service => {
            const selected = selection === service.en;
            const Icon = selected ? LuCheck : service.icon;
            return (
              <button key={service.en} type="button" aria-pressed={selected}
                onClick={() => setSelection(selected ? "" : service.en)}>
                <Icon aria-hidden="true" size={17} />
                {service[language]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="contact-name">{ar ? "الاسم" : "Name"}</label>
          <input
            id="contact-name"
            autoComplete="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={ar ? "اسمك الكامل" : "Your full name"}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-email">{ar ? "البريد الإلكتروني" : "Email"}</label>
          <input
            id="contact-email"
            autoComplete="email"
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message">{ar ? "أخبرني عن مشروعك" : "Tell me about your project"}</label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            ar
              ? "ما النتيجة التي تريد تحقيقها؟ ومتى تود البدء؟"
              : "What’s your goal, and when would you like to start?"
          }
        />
      </div>

      <button type="submit" className={styles.submit} disabled={submitting} aria-busy={submitting}>
        {submitting ? (
          <>
            <LuLoaderCircle className="spin-icon" size={17} aria-hidden="true" />
            <span>{ar ? "جاري الإرسال..." : "Sending..."}</span>
          </>
        ) : (
          <>
            <span>{ar ? "إرسال الرسالة" : "Send message"}</span>
            <span aria-hidden="true">{ar ? "↖" : "↗"}</span>
          </>
        )}
      </button>
    </form>
  );
}
