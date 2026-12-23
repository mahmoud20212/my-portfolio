"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, InputHTMLAttributes, useState } from "react";
import styles from "./admin.module.css";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  showLabel?: string;
  hideLabel?: string;
};

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { showLabel = "Show password", hideLabel = "Hide password", disabled, ...props },
    ref
  ) {
    const [visible, setVisible] = useState(false);

    return (
      <div className={styles.passwordWrap}>
        <input
          {...props}
          ref={ref}
          type={visible ? "text" : "password"}
          disabled={disabled}
        />
        <button
          type="button"
          className={styles.passwordToggle}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          title={visible ? hideLabel : showLabel}
          tabIndex={-1}
        >
          {visible ? (
            <EyeOff size={17} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Eye size={17} strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);

export default PasswordInput;
