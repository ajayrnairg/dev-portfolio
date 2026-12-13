import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { authService } from "../services";

export function useAdminAuth() {
  const router = useRouter();
  const [state, setState] = useState({
    isAuthenticated: false,
    loading: true,
    email: null,
  });

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        const session = await authService.getSession();
        if (!active) return;
        if (session?.authenticated) {
          setState({
            isAuthenticated: true,
            loading: false,
            email: session.email || null,
          });
        } else {
          router.replace("/anuvadamForEntering");
        }
      } catch {
        if (active) {
          router.replace("/anuvadamForEntering");
        }
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [router]);

  return state;
}
