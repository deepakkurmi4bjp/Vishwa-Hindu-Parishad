import QRCode from "qrcode";

export async function generateQRDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "H",
    margin: 2,
    color: {
      dark: "#FF6600",
      light: "#FFFFFF",
    },
    width: 256,
  });
}
