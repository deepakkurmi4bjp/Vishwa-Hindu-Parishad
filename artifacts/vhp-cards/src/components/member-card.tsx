import { forwardRef } from "react";
import { Member } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Hash, MapPin, Phone, UserCircle, Briefcase, Building2 } from "lucide-react";
import vhpLogoPath from "@assets/images_(6)_(5)_1777890316556.jpeg";
import bajrangLogoPath from "@assets/images_(6)_(6)_1777890214847.jpeg";

// ─────────────────────────────────────────────────────────────────────────────
// Screen preview card (large, visually rich)
// ─────────────────────────────────────────────────────────────────────────────
export function MemberCard({ member }: { member: Member }) {
  return (
    <Card className="w-full max-w-md mx-auto overflow-hidden shadow-2xl border-0 rounded-xl flex flex-col relative print:hidden">
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-primary/20 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-orange-500 p-4 text-primary-foreground flex items-center justify-between shadow-md relative z-10">
        <div className="bg-white p-1 rounded-full shadow-inner flex-shrink-0">
          <img src={vhpLogoPath} alt="VHP" className="w-11 h-11 object-contain rounded-full" />
        </div>
        <div className="flex-1 text-center px-2">
          <h2 className="font-bold text-base leading-tight uppercase tracking-wide">Vishwa Hindu Parishad</h2>
          <p className="text-xs font-semibold text-primary-foreground/90 uppercase tracking-widest">Bajrang Dal — Khand Taradehi</p>
        </div>
        <div className="bg-white p-1 rounded-full shadow-inner flex-shrink-0">
          <img src={bajrangLogoPath} alt="BD" className="w-11 h-11 object-contain rounded-full" />
        </div>
      </div>

      <CardContent className="p-0 flex-1 flex flex-col bg-white relative z-10">
        <div className="flex p-5 gap-5">
          {/* Photo */}
          <div className="flex-shrink-0 flex flex-col items-center gap-2">
            <div className="w-24 h-28 bg-muted rounded-md overflow-hidden border-2 border-primary/20 shadow-inner flex items-center justify-center relative">
              {member.photoUrl ? (
                <img src={member.photoUrl} alt={member.name} className="w-full h-full object-cover" />
              ) : (
                <UserCircle className="w-14 h-14 text-muted-foreground/50" />
              )}
              {member.status === "suspended" && (
                <div className="absolute inset-0 bg-red-500/20 backdrop-blur-[1px] flex items-center justify-center">
                  <div className="bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rotate-45 rounded shadow-lg uppercase tracking-wider">
                    Suspended
                  </div>
                </div>
              )}
            </div>
            {member.status === "active" ? (
              <Badge className="bg-green-500 hover:bg-green-600 shadow-sm text-xs">Active</Badge>
            ) : (
              <Badge variant="destructive" className="shadow-sm text-xs">Suspended</Badge>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col justify-center space-y-3">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">नाम / Name</p>
              <h3 className="font-bold text-xl leading-none text-foreground">{member.name}</h3>
            </div>

            {member.designation && (
              <div className="flex items-start gap-2">
                <Briefcase className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">पद / Designation</p>
                  <p className="font-semibold text-sm text-primary">{member.designation}</p>
                </div>
              </div>
            )}

            {member.workplace && (
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">कार्यक्षेत्र / Workplace</p>
                  <p className="font-medium text-sm">{member.workplace}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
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

        {/* QR footer */}
        <div className="mt-auto border-t border-gray-100 bg-gray-50/50 flex items-center justify-between p-4">
          <div className="flex flex-col w-full pr-4">
            <p className="text-[10px] text-muted-foreground mb-1 leading-tight">
              Scan QR code to verify this membership card. This card is property of VHP Bajrang Dal.
            </p>
            <p className="text-[8px] font-mono text-muted-foreground/50 truncate w-full">{member.hash}</p>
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

// ─────────────────────────────────────────────────────────────────────────────
// Print / Download card — exact 85.60mm × 53.98mm (ISO 7810 ID-1 / credit card)
// All styles are inline so html2canvas can capture them correctly.
// ─────────────────────────────────────────────────────────────────────────────
export const PrintCard = forwardRef<HTMLDivElement, { member: Member }>(
  function PrintCard({ member }, ref) {
    const suspended = member.status === "suspended";

    return (
      <div
        ref={ref}
        style={{
          width: "85.60mm",
          height: "53.98mm",
          fontFamily: "Arial, Helvetica, sans-serif",
          backgroundColor: "#ffffff",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          borderRadius: "3mm",
          boxSizing: "border-box",
          position: "relative",
          border: "0.3mm solid #e5e7eb",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(90deg, #c2400c 0%, #f97316 100%)",
            padding: "1.2mm 2mm",
            display: "flex",
            alignItems: "center",
            gap: "1.5mm",
            minHeight: "10.5mm",
            flexShrink: 0,
          }}
        >
          <img
            src={vhpLogoPath}
            alt="VHP"
            style={{ width: "7mm", height: "7mm", borderRadius: "50%", background: "white", padding: "0.4mm", objectFit: "contain", flexShrink: 0 }}
          />
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ color: "white", fontWeight: "bold", fontSize: "5.8pt", letterSpacing: "0.25mm", textTransform: "uppercase", lineHeight: 1.2 }}>
              Vishwa Hindu Parishad
            </div>
            <div style={{ color: "rgba(255,255,255,0.92)", fontSize: "4pt", letterSpacing: "0.15mm", textTransform: "uppercase", lineHeight: 1.3 }}>
              Bajrang Dal — Khand Taradehi
            </div>
          </div>
          <img
            src={bajrangLogoPath}
            alt="BD"
            style={{ width: "7mm", height: "7mm", borderRadius: "50%", background: "white", padding: "0.4mm", objectFit: "contain", flexShrink: 0 }}
          />
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            display: "flex",
            padding: "1.5mm 2mm 1mm 2mm",
            gap: "1.5mm",
            overflow: "hidden",
            backgroundColor: "white",
          }}
        >
          {/* Photo column */}
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.8mm" }}>
            <div
              style={{
                width: "17mm",
                height: "21mm",
                border: "0.5mm solid #f97316",
                borderRadius: "1mm",
                overflow: "hidden",
                backgroundColor: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {member.photoUrl ? (
                <img src={member.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ fontSize: "6mm", color: "#ccc" }}>👤</div>
              )}
              {suspended && (
                <div
                  style={{
                    position: "absolute", inset: 0,
                    background: "rgba(220,38,38,0.25)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  <div style={{ background: "#dc2626", color: "white", fontSize: "3pt", fontWeight: "bold", padding: "0.4mm 1mm", transform: "rotate(-35deg)", borderRadius: "0.5mm" }}>
                    SUSPENDED
                  </div>
                </div>
              )}
            </div>
            <div
              style={{
                fontSize: "3pt",
                fontWeight: "bold",
                padding: "0.3mm 1.5mm",
                borderRadius: "1mm",
                backgroundColor: suspended ? "#dc2626" : "#22c55e",
                color: "white",
                letterSpacing: "0.1mm",
              }}
            >
              {suspended ? "● SUSPENDED" : "● ACTIVE"}
            </div>
          </div>

          {/* Text info */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", gap: "0.5mm" }}>
            {/* Name */}
            <div style={{ marginBottom: "0.5mm" }}>
              <div style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.15mm", marginBottom: "0.2mm" }}>नाम / Name</div>
              <div style={{ fontSize: "7.5pt", fontWeight: "bold", color: "#111827", lineHeight: 1.1 }}>{member.name}</div>
            </div>

            {member.designation && (
              <div style={{ marginBottom: "0.4mm" }}>
                <div style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.15mm" }}>पद / Designation</div>
                <div style={{ fontSize: "5.5pt", fontWeight: "600", color: "#c2400c" }}>{member.designation}</div>
              </div>
            )}

            {member.workplace && (
              <div style={{ marginBottom: "0.4mm" }}>
                <div style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.15mm" }}>कार्यक्षेत्र / Workplace</div>
                <div style={{ fontSize: "4.5pt", color: "#374151" }}>{member.workplace}</div>
              </div>
            )}

            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.4mm" }}>
              <div style={{ display: "flex", gap: "1mm" }}>
                <span style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", minWidth: "6mm", flexShrink: 0 }}>ID</span>
                <span style={{ fontSize: "4.5pt", fontWeight: "bold", fontFamily: "Courier, monospace", color: "#111827" }}>{member.membershipNumber}</span>
              </div>
              <div style={{ display: "flex", gap: "1mm" }}>
                <span style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", minWidth: "6mm", flexShrink: 0 }}>Mobile</span>
                <span style={{ fontSize: "4.5pt", color: "#111827" }}>{member.mobile}</span>
              </div>
              <div style={{ display: "flex", gap: "1mm", alignItems: "flex-start" }}>
                <span style={{ fontSize: "3pt", color: "#9ca3af", textTransform: "uppercase", minWidth: "6mm", flexShrink: 0, paddingTop: "0.3mm" }}>Addr.</span>
                <span style={{ fontSize: "4pt", color: "#374151", lineHeight: 1.25, overflow: "hidden", maxHeight: "6mm" }}>{member.address}</span>
              </div>
            </div>
          </div>

          {/* QR code */}
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: "1mm" }}>
            <div style={{ border: "0.4mm solid #e5e7eb", borderRadius: "1mm", padding: "0.5mm", background: "white" }}>
              {member.qrData ? (
                <img src={member.qrData} alt="QR" style={{ width: "16mm", height: "16mm", display: "block" }} />
              ) : (
                <div style={{ width: "16mm", height: "16mm", background: "#f5f5f5" }} />
              )}
            </div>
            <div style={{ fontSize: "2.8pt", color: "#9ca3af", marginTop: "0.5mm", textAlign: "center" }}>Scan to Verify</div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            background: "linear-gradient(90deg, #fff7ed, #fef3c7)",
            borderTop: "0.3mm solid #fed7aa",
            padding: "0.6mm 2mm",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            minHeight: "5mm",
          }}
        >
          <div style={{ fontSize: "2.5pt", color: "#9ca3af", fontFamily: "Courier, monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "65mm" }}>
            {member.hash}
          </div>
          <div style={{ fontSize: "3pt", color: "#c2400c", fontWeight: "bold", flexShrink: 0 }}>
            VHP BAJRANG DAL
          </div>
        </div>
      </div>
    );
  }
);
