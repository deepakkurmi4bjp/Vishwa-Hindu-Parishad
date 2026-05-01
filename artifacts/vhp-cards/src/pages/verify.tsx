import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { 
  useCheckMemberValidity, 
  getCheckMemberValidityQueryKey 
} from "@workspace/api-client-react";
import logoPath from "@assets/Picsart_26-03-16_16-07-43-527_1777651372903.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle, XCircle, Share2, MapPin, Phone, Hash, MessageCircle } from "lucide-react";
import { MemberCard } from "@/components/member-card";

export default function VerifyPage() {
  const [searchParams, setSearchParams] = useState<URLSearchParams | null>(null);
  
  useEffect(() => {
    setSearchParams(new URLSearchParams(window.location.search));
  }, []);

  if (!searchParams) return null;

  const id = searchParams.get("id");
  const hash = searchParams.get("hash");

  if (!id || !hash) {
    return <WelcomePage />;
  }

  return <VerificationResult id={id} hash={hash} />;
}

function WelcomePage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-xl border-t-8 border-t-primary">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-6">
            <div className="bg-white p-2 rounded-full shadow-md">
              <img src={logoPath} alt="VHP Bajrang Dal" className="w-32 h-32 object-contain" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-secondary mb-2">VHP Bajrang Dal</h1>
          <h2 className="text-xl font-semibold text-primary">Khand Taradehi</h2>
          <p className="text-muted-foreground mt-4 font-medium">Digital Membership Portal</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-center pt-6 pb-8">
          <p className="text-sm">
            Scan a member's QR code to verify their identity and membership status.
          </p>
          <div className="mt-4">
            <Link href="/admin">
              <Button variant="outline" className="w-full">
                Admin Login
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function VerificationResult({ id, hash }: { id: string; hash: string }) {
  const { data, isLoading, isError } = useCheckMemberValidity(id, { hash }, {
    query: {
      enabled: !!id && !!hash,
      queryKey: getCheckMemberValidityQueryKey(id, { hash })
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md p-6">
          <div className="flex justify-center mb-6">
            <Skeleton className="w-24 h-24 rounded-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4 mx-auto" />
            <Skeleton className="h-6 w-1/2 mx-auto" />
            <div className="grid grid-cols-2 gap-4 mt-8">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-xl border-t-8 border-t-destructive">
          <CardContent className="pt-10 pb-8 text-center flex flex-col items-center">
            <XCircle className="w-20 h-20 text-destructive mb-6" />
            <h1 className="text-2xl font-bold text-destructive mb-2">QR Code Invalid</h1>
            <h2 className="text-xl font-bold text-destructive mb-6">यह QR कोड अमान्य है</h2>
            <p className="text-muted-foreground mb-8">
              This membership card could not be verified or does not exist in our system.
            </p>
            <Link href="/">
              <Button variant="outline">Return Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (data.tampered) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-xl border-t-8 border-t-destructive bg-destructive/5">
          <CardContent className="pt-10 pb-8 text-center flex flex-col items-center">
            <AlertTriangle className="w-20 h-20 text-destructive mb-6" />
            <h1 className="text-3xl font-black text-destructive mb-2 uppercase tracking-wide">Invalid QR</h1>
            <h2 className="text-2xl font-bold text-destructive mb-6">यह QR कोड अमान्य है</h2>
            <div className="bg-destructive/10 p-4 rounded-md text-destructive font-semibold border border-destructive/20 w-full">
              SECURITY WARNING: This card appears to have been tampered with or forged.
            </div>
            <Link href="/" className="mt-8">
              <Button variant="outline">Return Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { member, valid } = data;

  if (!member) {
    return null; // Should not happen if tampered check passes and there's no error, but type safety
  }

  const isSuspended = !valid && !data.tampered;

  const handleWhatsAppShare = () => {
    const text = `VHP Bajrang Dal Khand Taradehi - Sadasya Satyapan: Naam : ${member.name} | Sadasyta Kramank : ${member.membershipNumber} | Sthiti : Manya (Valid)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center py-10 px-4 bg-muted/30">
      <div className="w-full max-w-md mb-6 flex justify-center">
        <img src={logoPath} alt="Logo" className="h-16 object-contain" />
      </div>

      <div className="w-full max-w-md mb-6">
        {valid ? (
          <div className="bg-green-100 border-2 border-green-500 rounded-lg p-4 flex items-center gap-4 shadow-sm">
            <CheckCircle className="w-10 h-10 text-green-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-green-800 text-lg">Verified Member</h3>
              <p className="text-green-700 font-medium">प्रमाणित सदस्य</p>
            </div>
          </div>
        ) : (
          <div className="bg-red-100 border-2 border-red-500 rounded-lg p-4 flex items-center gap-4 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-red-800 text-lg">Suspended Member</h3>
              <p className="text-red-700 font-medium">सदस्य निलंबित</p>
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-md mb-8">
        <MemberCard member={member} />
      </div>

      <div className="w-full max-w-md flex flex-col gap-3">
        <Button 
          className="w-full py-6 text-lg bg-[#25D366] hover:bg-[#128C7E] text-white flex items-center gap-2"
          onClick={handleWhatsAppShare}
        >
          <MessageCircle className="w-6 h-6" />
          Verify via WhatsApp
        </Button>
        <Link href="/">
          <Button variant="outline" className="w-full py-6 text-lg">
            Scan Another Card
          </Button>
        </Link>
      </div>
    </div>
  );
}
