import { useEffect, useState } from "react";
import api from "../../services/api";
import styles from "./WakeNotice.module.css";

// Show the message only when a request takes at least this long.
const SLOW_AFTER_SECONDS = 3;

export default function WakeNotice() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const pending = new Map(); // request -> start time

    const requestId = api.interceptors.request.use((config) => {
      pending.set(config, Date.now());
      return config;
    });

    const responseId = api.interceptors.response.use(
      (response) => {
        pending.delete(response.config);
        return response;
      },
      (error) => {
        pending.delete(error.config);
        return Promise.reject(error);
      },
    );

    const timer = setInterval(() => {
      const oldest = pending.values().next().value;
      const waited = oldest ? Math.floor((Date.now() - oldest) / 1000) : 0;
      setSeconds(waited >= SLOW_AFTER_SECONDS ? waited : 0);
    }, 1000);

    return () => {
      clearInterval(timer);
      api.interceptors.request.eject(requestId);
      api.interceptors.response.eject(responseId);
    };
  }, []);

  if (!seconds) return null;

  return (
    <div role="status" className={styles.notice}>
      <span className={styles.spinner} />
      Server is waking up, please wait… {seconds}s
    </div>
  );
}
