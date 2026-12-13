import { useEffect } from "react";
import { useRouter } from "next/router";

export function useUnsavedChangesWarning(isDirty) {
  const router = useRouter();

  useEffect(() => {
    if (!isDirty) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const handleRouteChangeStart = (url) => {
      if (url === router.asPath) return;
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to leave this page?"
      );
      if (!confirmed) {
        router.events.emit("routeChangeError");
        // Abort Next.js client navigation cleanly
        throw "Route change aborted due to unsaved changes.";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    router.events.on("routeChangeStart", handleRouteChangeStart);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      router.events.off("routeChangeStart", handleRouteChangeStart);
    };
  }, [isDirty, router]);
}
