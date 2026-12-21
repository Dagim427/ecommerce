import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "../services/getList";

// Load data and keep track of loading and errors.
// "fetcher" and "initial" must not change on every render:
// use a function and a value from outside the component, or useCallback.
export function useFetch(fetcher, initial, fallback) {
  const [state, setState] = useState({ source: null, data: initial, error: "" });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    // Ignore an old answer if a newer request has started.
    let ignore = false;

    fetcher()
      .then((data) => {
        if (!ignore) setState({ source: fetcher, data, error: "" });
      })
      .catch((err) => {
        if (ignore) return;

        setState((old) => ({
          source: fetcher,
          data: old.source === fetcher ? old.data : initial,
          error: getErrorMessage(err, fallback),
        }));
      });

    return () => {
      ignore = true;
    };
  }, [fetcher, initial, fallback, reloadKey]);

  const current = state.source === fetcher;

  return {
    data: current ? state.data : initial,
    error: current ? state.error : "",
    loading: !current,
    reload,
  };
}
