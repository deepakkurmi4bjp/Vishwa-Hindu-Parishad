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
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0" style={{ top: "70px", bottom: "100px" }}>
          <img src={bajrangLogoPath} alt="" className="w-48 h-48 object-contain opacity-[0.06]" />
        </div>

        <div className="flex p-5 gap-5 relative z-10">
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
              <Badge className="bg-green-500 hover:bg-green-600 shadow-sm text-xs">● Active</Badge>
            ) : (
              <Badge variant="destructive" className="shadow-sm text-xs">● Suspended</Badge>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col justify-center space-y-2.5">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">नाम / Name</p>
              <h3 className="font-bold text-xl leading-none text-foreground">{member.name}</h3>
            </div>

            {member.designation && (
              <div className="flex items-start gap-2">
                <Briefcase className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">पद / Designation</p>
                  <p className="font-semibold text-sm text-primary">{member.designation}</p>
                </div>
              </div>
            )}

            {member.workplace && (
              <div className="flex items-start gap-2">
                <Building2 className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">कार्यक्षेत्र / Workplace</p>
                  <p className="font-medium text-sm">{member.workplace}</p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-start gap-2">
                <Hash className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">ID / सदस्यता क्रमांक</p>
                  <p className="font-mono font-bold text-sm">{member.membershipNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">Mobile / मोबाइल</p>
                  <p className="font-medium text-sm">{member.mobile}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">Address / पता</p>
                  <p className="font-medium text-sm leading-tight">{member.address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* QR footer */}
        <div className="mt-auto border-t border-gray-100 bg-gray-50/50 flex items-center justify-between p-4 relative z-10">
          <div className="flex flex-col w-full pr-4">
            <p className="text-[10px] text-muted-foreground mb-1 leading-tight">
              Scan QR code to verify this membership card. Property of VHP Bajrang Dal.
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
// PrintCard — exact 85.60mm × 53.98mm (ISO 7810 ID-1 credit card size)
// Bajrang Dal logo as background watermark; all member details fully visible.
// All styles are inline so html2canvas captures them correctly at 600 DPI.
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
          display: "flex",
          flexDirection: "column",
          borderRadius: "2.5mm",
          boxSizing: "border-box",
          position: "relative",
          overflow: "hidden",
          border: "0.3mm solid #d1d5db",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            background: "linear-gradient(90deg, #9a3412 0%, #ea580c 50%, #f97316 100%)",
            padding: "1mm 2mm",
            display: "flex",
            alignItems: "center",
            gap: "1.5mm",
            height: "11mm",
            flexShrink: 0,
            boxSizing: "border-box",
          }}
        >
          <img
            src={vhpLogoPath}
            alt="VHP"
            style={{
              width: "8mm", height: "8mm",
              borderRadius: "50%",
              background: "white",
              padding: "0.5mm",
              objectFit: "contain",
              flexShrink: 0,
              boxSizing: "border-box",
            }}
          />
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{
              color: "white", fontWeight: "bold",
              fontSize: "6.5pt", letterSpacing: "0.4mm",
              textTransform: "uppercase", lineHeight: 1.2,
            }}>
              VISHWA HINDU PARISHAD
            </div>
            <div style={{
              color: "rgba(255,255,255,0.95)",
              fontSize: "4.2pt", letterSpacing: "0.2mm",
              textTransform: "uppercase", lineHeight: 1.3,
            }}>
              BAJRANG DAL — KHAND TARADEHI
            </div>
          </div>
          <img
            src={bajrangLogoPath}
            alt="BD"
            style={{
              width: "8mm", height: "8mm",
              borderRadius: "50%",
              background: "white",
              padding: "0.5mm",
              objectFit: "contain",
              flexShrink: 0,
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* ── Body ── */}
        <div
          style={{
            flex: 1,
            display: "flex",
            padding: "1.2mm 1.8mm 1mm 1.8mm",
            gap: "1.5mm",
            position: "relative",
            overflow: "hidden",
            backgroundColor: "#ffffff",
            boxSizing: "border-box",
          }}
        >
          {/* Bajrang Dal watermark */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "32mm",
              height: "32mm",
              opacity: 0.07,
              pointerEvents: "none",
              zIndex: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={bajrangLogoPath}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>

          {/* Photo column */}
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.7mm",
              zIndex: 1,
              position: "relative",
            }}
          >
            <div
              style={{
                width: "17mm",
                height: "22mm",
                border: "0.6mm solid #f97316",
                borderRadius: "1mm",
                overflow: "hidden",
                backgroundColor: "#f3f4f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                flexShrink: 0,
                boxSizing: "border-box",
              }}
            >
              {member.photoUrl ? (
                <img
                  src={member.photoUrl}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              ) : (
                <div style={{ fontSize: "7mm", color: "#9ca3af" }}>👤</div>
              )}
              {suspended && (
                <div
                  style={{
                    position: "absolute", inset: 0,
                    background: "rgba(220,38,38,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  <div style={{
                    background: "#dc2626", color: "white",
                    fontSize: "3pt", fontWeight: "bold",
                    padding: "0.3mm 0.8mm",
                    transform: "rotate(-30deg)",
                    borderRadius: "0.5mm",
                    letterSpacing: "0.1mm",
                  }}>
                    SUSPENDED
                  </div>
                </div>
              )}
            </div>

            {/* Status badge */}
            <div
              style={{
                fontSize: "3pt",
                fontWeight: "bold",
                padding: "0.4mm 2mm",
                borderRadius: "1mm",
                backgroundColor: suspended ? "#dc2626" : "#16a34a",
                color: "white",
                letterSpacing: "0.15mm",
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {suspended ? "● SUSPENDED" : "● ACTIVE"}
            </div>
          </div>

          {/* Member details */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "0.55mm",
              overflow: "hidden",
              zIndex: 1,
              position: "relative",
            }}
          >
            {/* Name */}
            <div>
              <div style={{
                fontSize: "2.8pt", color: "#6b7280",
                textTransform: "uppercase", letterSpacing: "0.15mm",
                lineHeight: 1,
              }}>
                नाम / NAME
              </div>
              <div style={{
                fontSize: "8pt", fontWeight: "900",
                color: "#111827", lineHeight: 1.1,
                letterSpacing: "0.05mm",
              }}>
                {member.name}
              </div>
            </div>

            {/* Divider after name */}
            <div style={{ height: "0.2mm", background: "#f97316", margin: "0.3mm 0", opacity: 0.5 }} />

            {/* Designation */}
            {member.designation && (
              <div style={{ display: "flex", gap: "0.8mm", alignItems: "baseline" }}>
                <span style={{
                  fontSize: "2.8pt", color: "#6b7280",
                  textTransform: "uppercase", letterSpacing: "0.12mm",
                  flexShrink: 0, minWidth: "6mm",
                }}>
                  पद
                </span>
                <span style={{
                  fontSize: "5pt", fontWeight: "700",
                  color: "#c2400c", lineHeight: 1.2,
                }}>
                  {member.designation}
                </span>
              </div>
            )}

            {/* Workplace */}
            {member.workplace && (
              <div style={{ display: "flex", gap: "0.8mm", alignItems: "baseline" }}>
                <span style={{
                  fontSize: "2.8pt", color: "#6b7280",
                  textTransform: "uppercase", letterSpacing: "0.12mm",
                  flexShrink: 0, minWidth: "6mm",
                }}>
                  क्षेत्र
                </span>
                <span style={{
                  fontSize: "4.5pt", color: "#374151", lineHeight: 1.2,
                }}>
                  {member.workplace}
                </span>
              </div>
            )}

            {/* Thin divider */}
            <div style={{ height: "0.15mm", background: "#e5e7eb", margin: "0.2mm 0" }} />

            {/* ID */}
            <div style={{ display: "flex", gap: "0.8mm", alignItems: "center" }}>
              <span style={{
                fontSize: "2.8pt", color: "#6b7280",
                textTransform: "uppercase", letterSpacing: "0.12mm",
                flexShrink: 0, minWidth: "6mm",
              }}>
                ID
              </span>
              <span style={{
                fontSize: "4.8pt", fontWeight: "bold",
                fontFamily: "Courier New, Courier, monospace",
                color: "#1e40af", letterSpacing: "0.1mm",
              }}>
                {member.membershipNumber}
              </span>
            </div>

            {/* Mobile */}
            <div style={{ display: "flex", gap: "0.8mm", alignItems: "center" }}>
              <span style={{
                fontSize: "2.8pt", color: "#6b7280",
                textTransform: "uppercase", letterSpacing: "0.12mm",
                flexShrink: 0, minWidth: "6mm",
              }}>
                मोबाइल
              </span>
              <span style={{ fontSize: "4.8pt", color: "#111827", fontWeight: "600" }}>
                {member.mobile}
              </span>
            </div>

            {/* Address */}
            <div style={{ display: "flex", gap: "0.8mm", alignItems: "flex-start" }}>
              <span style={{
                fontSize: "2.8pt", color: "#6b7280",
                textTransform: "uppercase", letterSpacing: "0.12mm",
                flexShrink: 0, minWidth: "6mm",
                paddingTop: "0.3mm",
              }}>
                पता
              </span>
              <span style={{
                fontSize: "4pt", color: "#374151",
                lineHeight: 1.3,
                wordBreak: "break-word",
                overflowWrap: "break-word",
              }}>
                {member.address}
              </span>
            </div>
          </div>

          {/* QR code column */}
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "0.5mm",
              paddingTop: "0.5mm",
              zIndex: 1,
              position: "relative",
            }}
          >
            <div
              style={{
                border: "0.5mm solid #e5e7eb",
                borderRadius: "1mm",
                padding: "0.6mm",
                backgroundColor: "white",
                boxShadow: "0 0 0 0.3mm rgba(249,115,22,0.3)",
              }}
            >
              {member.qrData ? (
                <img
                  src={member.qrData}
                  alt="QR"
                  style={{ width: "17mm", height: "17mm", display: "block" }}
                />
              ) : (
                <div style={{ width: "17mm", height: "17mm", backgroundColor: "#f5f5f5" }} />
              )}
            </div>
            <div style={{
              fontSize: "2.8pt", color: "#6b7280",
              textAlign: "center", lineHeight: 1.2,
            }}>
              Scan to<br />Verify
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div
          style={{
            background: "linear-gradient(90deg, #fff7ed 0%, #fef3c7 100%)",
            borderTop: "0.3mm solid #fed7aa",
            padding: "0.7mm 2mm",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            height: "5.5mm",
            boxSizing: "border-box",
          }}
        >
          <div style={{
            fontSize: "2.3pt", color: "#9ca3af",
            fontFamily: "Courier New, Courier, monospace",
            overflow: "hidden", textOverflow: "ellipsis",
            whiteSpace: "nowrap", maxWidth: "62mm",
            letterSpacing: "0.05mm",
          }}>
            {member.hash}
          </div>
          <div style={{
            fontSize: "3.2pt", color: "#c2400c",
            fontWeight: "bold", flexShrink: 0,
            letterSpacing: "0.2mm",
          }}>
            VHP BAJRANG DAL
          </div>
        </div>
      </div>
    );
  }
);
