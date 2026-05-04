import { Member } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Hash, UserCircle } from "lucide-react";
import vhpLogoPath from "@assets/images_(6)_(5)_1777890316556.jpeg";
import bajrangLogoPath from "@assets/images_(6)_(6)_1777890214847.jpeg";

export function MemberCard({ member }: { member: Member }) {
  return (
    <Card className="w-full max-w-md mx-auto overflow-hidden shadow-2xl border-0 rounded-xl flex flex-col relative print:shadow-none print:border print:border-gray-200">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-primary/20 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-orange-500 p-4 text-primary-foreground flex items-center justify-between shadow-md relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-full shadow-inner flex-shrink-0">
            <img src={vhpLogoPath} alt="VHP Logo" className="w-12 h-12 object-contain rounded-full" />
          </div>
          <div className="flex-1 text-center">
            <h2 className="font-bold text-base leading-tight uppercase tracking-wide">Vishwa Hindu Parishad</h2>
            <p className="text-xs font-semibold text-primary-foreground/90 uppercase tracking-widest">Bajrang Dal Khand Taradehi</p>
          </div>
          <div className="bg-white p-1 rounded-full shadow-inner flex-shrink-0">
            <img src={bajrangLogoPath} alt="Bajrang Dal Logo" className="w-12 h-12 object-contain rounded-full" />
          </div>
        </div>
      </div>

      <CardContent className="p-0 flex-1 flex flex-col bg-white relative z-10">
        <div className="flex p-6 gap-6">
          {/* Photo Section */}
          <div className="flex-shrink-0 flex flex-col items-center gap-3">
            <div className="w-28 h-32 bg-muted rounded-md overflow-hidden border-2 border-primary/20 shadow-inner flex items-center justify-center relative">
              {member.photoUrl ? (
                <img src={member.photoUrl} alt={member.name} className="w-full h-full object-cover" />
              ) : (
                <UserCircle className="w-16 h-16 text-muted-foreground/50" />
              )}
              {member.status === "suspended" && (
                <div className="absolute inset-0 bg-red-500/20 backdrop-blur-[1px] flex items-center justify-center">
                  <div className="bg-red-600 text-white text-xs font-bold px-2 py-1 rotate-45 rounded shadow-lg uppercase tracking-wider">
                    Suspended
                  </div>
                </div>
              )}
            </div>
            
            {member.status === "active" ? (
              <Badge className="bg-green-500 hover:bg-green-600 shadow-sm">Active</Badge>
            ) : (
              <Badge variant="destructive" className="shadow-sm">Suspended</Badge>
            )}
          </div>

          {/* Details Section */}
          <div className="flex-1 flex flex-col justify-center space-y-4">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Name / नाम</p>
              <h3 className="font-bold text-xl leading-none text-foreground">{member.name}</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Hash className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">ID / सदस्यता क्रमांक</p>
                  <p className="font-mono font-bold text-sm">{member.membershipNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">Mobile / मोबाइल</p>
                  <p className="font-medium text-sm">{member.mobile}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">Address / पता</p>
                  <p className="font-medium text-sm leading-tight">{member.address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* QR Code and Footer */}
        <div className="mt-auto border-t border-gray-100 bg-gray-50/50 flex items-center justify-between p-4">
          <div className="flex flex-col w-full pr-4">
            <p className="text-[10px] text-muted-foreground mb-1 leading-tight">
              Scan QR code to verify this membership card digitally. This card is property of VHP Bajrang Dal.
            </p>
            <p className="text-[8px] font-mono text-muted-foreground/50 truncate w-full" title={member.hash}>
              {member.hash}
            </p>
          </div>
          <div className="flex-shrink-0 bg-white p-1.5 rounded-lg shadow-sm border border-gray-200">
            {member.qrData ? (
              <img src={member.qrData} alt="QR Code" className="w-20 h-20" />
            ) : (
              <div className="w-20 h-20 bg-muted flex items-center justify-center">
                <span className="text-xs text-muted-foreground">No QR</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
