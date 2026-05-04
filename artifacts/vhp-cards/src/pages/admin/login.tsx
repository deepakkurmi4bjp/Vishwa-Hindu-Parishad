import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, ShieldCheck } from "lucide-react";
import vhpLogoPath from "@assets/images_(6)_(5)_1777890316556.jpeg";
import bajrangLogoPath from "@assets/images_(6)_(6)_1777890214847.jpeg";

const ADMIN_PIN = "vhp2024";
const SESSION_KEY = "vhp_admin_auth";

export function isAdminAuthenticated(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}

export function adminLogout() {
  sessionStorage.removeItem(SESSION_KEY);
}

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (pin === ADMIN_PIN) {
        sessionStorage.setItem(SESSION_KEY, "true");
        setError(false);
        onSuccess();
      } else {
        setError(true);
        setPin("");
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm shadow-xl border-t-4 border-t-primary">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center gap-4 mb-4">
            <img src={vhpLogoPath} alt="VHP Logo" className="w-16 h-16 object-contain rounded-full bg-white p-1 shadow" />
            <img src={bajrangLogoPath} alt="Bajrang Dal Logo" className="w-16 h-16 object-contain rounded-full bg-white p-1 shadow" />
          </div>
          <CardTitle className="flex items-center justify-center gap-2 text-xl">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Admin Access
          </CardTitle>
          <CardDescription>
            VHP Bajrang Dal Khand Taradehi<br />
            Admin Panel mein login karein
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Password / पासवर्ड</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Enter admin password"
                  value={pin}
                  onChange={(e) => { setPin(e.target.value); setError(false); }}
                  className={`pl-10 ${error ? "border-destructive focus-visible:ring-destructive" : ""}`}
                  autoFocus
                />
              </div>
              {error && (
                <p className="text-sm text-destructive font-medium">
                  Galat password. Dobara try karein.
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={!pin || loading}>
              {loading ? "Verifying..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
