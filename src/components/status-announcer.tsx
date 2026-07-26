import { useEffect, useRef, useState } from "react";

let announce: ((message: string) => void) | null = null;

export function announceStatus(message: string) {
  announce?.(message);
}

export function StatusAnnouncer() {
  const [message, setMessage] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    announce = (msg: string) => {
      setMessage("");
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setMessage(msg), 50);
    };
    return () => {
      announce = null;
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <output aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </output>
  );
}
