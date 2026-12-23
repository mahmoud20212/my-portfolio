"use client";

import { Archive, CheckCircle2, Mail, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/app/Language";
import { useToast } from "../../AdminToast";
import styles from "../../admin.module.css";

type ContactMsg = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function MessagesManager({ initialMessages }: { initialMessages: ContactMsg[] }) {
  const { ar } = useLanguage();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMsg[]>(initialMessages);

  async function updateStatus(id: string, status: "NEW" | "READ" | "ARCHIVED") {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast(ar ? "تعذر تحديث حالة الرسالة" : "Failed to update message status", "error");
        return;
      }
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      toast(
        status === "READ"
          ? ar ? "تم تعليم الرسالة كمقروءة." : "Marked as read."
          : ar ? "تمت أرشفة الرسالة." : "Message archived.",
        "success"
      );
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(ar ? "هل أنت متأكد من حذف هذه الرسالة؟" : "Are you sure you want to delete this message?")) return;
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast(ar ? "تعذر حذف الرسالة" : "Failed to delete message", "error");
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast(ar ? "تم حذف الرسالة." : "Message deleted.", "success");
    } catch {
      toast(ar ? "تعذر الاتصال بالخادم" : "Could not connect to server", "error");
    }
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1>{ar ? "رسائل التواصل" : "Contact Messages"}</h1>
          <p>
            {ar
              ? `${messages.length} رسالة واردة من نموذج التواصل.`
              : `${messages.length} messages received from the contact form.`}
          </p>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className={styles.card}>
          <p style={{ color: "var(--admin-muted)" }}>
            {ar ? "لا توجد رسائل حتى الآن." : "No messages yet."}
          </p>
        </div>
      ) : (
        messages.map((msg) => (
          <article
            key={msg.id}
            className={`${styles.msgItem} ${msg.status === "NEW" ? styles.msgNew : ""}`}
          >
            <div className={styles.msgHead}>
              <div>
                <strong>{msg.name}</strong>{" "}
                <span className={styles.msgMeta} dir="ltr">
                  ({msg.email})
                </span>
                {msg.subject && (
                  <div style={{ fontSize: "0.9rem", fontWeight: 600, marginTop: 4 }}>
                    {msg.subject}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span
                  className={`${styles.badge} ${
                    msg.status === "NEW"
                      ? styles.badgeAmber
                      : msg.status === "READ"
                      ? styles.badgeGreen
                      : ""
                  }`}
                >
                  {msg.status === "NEW"
                    ? ar ? "جديدة" : "New"
                    : msg.status === "READ"
                    ? ar ? "مقروءة" : "Read"
                    : ar ? "مؤرشفة" : "Archived"}
                </span>
                <span className={styles.msgMeta} dir="ltr">
                  {new Date(msg.createdAt).toLocaleString(ar ? "ar-EG" : "en-GB")}
                </span>
              </div>
            </div>

            <p className={styles.msgBody}>{msg.message}</p>

            <div className={styles.actionsCell}>
              {msg.status !== "READ" && (
                <button
                  type="button"
                  onClick={() => updateStatus(msg.id, "READ")}
                  className={styles.btnSecondary}
                >
                  <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{ar ? "تعليم كمقروءة" : "Mark as read"}</span>
                </button>
              )}
              {msg.status !== "ARCHIVED" && (
                <button
                  type="button"
                  onClick={() => updateStatus(msg.id, "ARCHIVED")}
                  className={styles.btnSecondary}
                >
                  <Archive size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{ar ? "أرشفة" : "Archive"}</span>
                </button>
              )}
              <a href={`mailto:${msg.email}`} className={styles.btnSecondary}>
                <Mail size={14} strokeWidth={2} aria-hidden="true" />
                <span>{ar ? "رد عبر البريد" : "Reply via email"}</span>
              </a>
              <button
                type="button"
                onClick={() => handleDelete(msg.id)}
                className={styles.btnDanger}
              >
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                <span>{ar ? "حذف" : "Delete"}</span>
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
