import { useEffect, useState } from "react";

// Same as useState, but saves to the browser so the plan
// is still there after refreshing the page.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      /* storage full or blocked – ignore */
    }
  }, [key, value]);

  return [value, setValue];
}
