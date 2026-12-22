"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { ShieldAlert } from "lucide-react";

type TurnstileAction = "login" | "register" | "forgot_password";
type WidgetSize = "flexible" | "compact";

const COMPACT_WIDGET_QUERY = "(max-width: 383px)";

export function TurnstileCaptcha({
  siteKey,
  action,
  resetSignal,
  onReadyChange,
}: {
  siteKey: string | null;
  action: TurnstileAction;
  resetSignal: unknown;
  onReadyChange: (ready: boolean) => void;
}) {
  const widgetRef = useRef<TurnstileInstance | null>(null);
  const lastResetSignal = useRef(resetSignal);
  const widgetSizeRef = useRef<WidgetSize>("flexible");
  const [token, setToken] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [widgetSize, setWidgetSize] = useState<WidgetSize>("flexible");

  const handleFailure = useCallback(() => {
    setToken(null);
    setFailed(true);
    onReadyChange(false);
  }, [onReadyChange]);

  const scriptOptions = useMemo(() => ({ onError: handleFailure }), [handleFailure]);

  useEffect(() => {
    const query = window.matchMedia(COMPACT_WIDGET_QUERY);
    const update = () => {
      const nextSize: WidgetSize = query.matches ? "compact" : "flexible";
      if (widgetSizeRef.current === nextSize) return;
      widgetSizeRef.current = nextSize;
      setWidgetSize(nextSize);
      setToken(null);
      setFailed(false);
      onReadyChange(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [onReadyChange]);

  useEffect(() => {
    if (lastResetSignal.current === resetSignal) return;
    lastResetSignal.current = resetSignal;
    setToken(null);
    setFailed(false);
    onReadyChange(false);
    widgetRef.current?.reset();
  }, [resetSignal, onReadyChange]);

  if (!siteKey) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex w-full justify-center sm:justify-start">
        <Turnstile
          ref={widgetRef}
          siteKey={siteKey}
          options={{ action, theme: "auto", size: widgetSize, responseField: false }}
          scriptOptions={scriptOptions}
          onSuccess={(value) => {
            setToken(value);
            setFailed(false);
            onReadyChange(true);
          }}
          onExpire={() => {
            setToken(null);
            onReadyChange(false);
          }}
          onError={handleFailure}
          onTimeout={handleFailure}
          onUnsupported={handleFailure}
        />
      </div>
      {failed && (
        <p className="flex items-center gap-1.5 text-xs text-error" role="alert">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Security check could not load. Please refresh the page and try again.
        </p>
      )}
      <input type="hidden" name="captchaToken" value={token ?? ""} />
    </div>
  );
}
