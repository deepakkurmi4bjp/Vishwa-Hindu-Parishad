import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useGetMember,
  useUpdateMember,
  useUpdateMemberStatus,
  useDeleteMember,
  useListScans,
  getGetMemberQueryKey,
  getGetDashboardStatsQueryKey,
  getListMembersQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { MemberCard, PrintCard } from "@/components/member-card";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Printer,
  Trash2,
  Edit,
  PowerOff,
  Power,
  History,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Download,
} from "lucide-react";
import { PhotoUpload } from "@/components/photo-upload";
import html2canvas from "html2canvas";

const editFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  membershipNumber: z.string().min(1, "Membership number is required."),
  mobile: z.string().min(10, "Mobile number must be at least 10 digits."),
  address: z.string().min(5, "Address must be at least 5 characters."),
  designation: z.string().optional(),
  workplace: z.string().optional(),
  photoUrl: z.string().optional(),
});

export default function AdminMemberDetail({ params }: { params: { id: string } }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const printCardRef = useRef<HTMLDivElement>(null);

  const id = params.id;

  const { data: member, isLoading: memberLoading } = useGetMember(id);
  const { data: scans, isLoading: scansLoading } = useListScans({ memberId: id }, { query: { enabled: !!id } });

  const updateStatus = useUpdateMemberStatus();
  const deleteMember = useDeleteMember();
  const updateMember = useUpdateMember();

  const editForm = useForm<z.infer<typeof editFormSchema>>({
    resolver: zodResolver(editFormSchema),
    values: {
      name: member?.name || "",
      membershipNumber: member?.membershipNumber || "",
      mobile: member?.mobile || "",
      address: member?.address || "",
      designation: member?.designation || "",
      workplace: member?.workplace || "",
      photoUrl: member?.photoUrl || "",
    },
  });

  // ── Print: open browser print dialog (uses @media print CSS) ──
  const handlePrint = () => {
    window.print();
  };

  // ── Download: render hidden PrintCard → html2canvas → PNG ──
  const handleDownload = async () => {
    if (!printCardRef.current || !member) return;
    setIsDownloading(true);
    try {
      // scale = 600 DPI / 96 screen DPI ≈ 6.25  →  2023×1276 px output
      const scale = 600 / 96;
      const canvas = await html2canvas(printCardRef.current, {
        scale,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        allowTaint: true,
      });

      const link = document.createElement("a");
      link.download = `${member.name.replace(/\s+/g, "_")}_ID_Card.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast({ title: "Card Downloaded", description: "PNG saved at 600 DPI (85.60mm × 53.98mm)." });
    } catch {
      toast({ variant: "destructive", title: "Download Failed", description: "Could not generate card image. Please try again." });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleToggleStatus = () => {
    if (!member) return;
    const newStatus = member.status === "active" ? "suspended" : "active";
    updateStatus.mutate(
      { id, data: { status: newStatus } },
      {
        onSuccess: (updatedMember) => {
          queryClient.setQueryData(getGetMemberQueryKey(id), updatedMember);
          toast({ title: "Status Updated", description: `Member has been ${newStatus === "active" ? "activated" : "suspended"}.` });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Update Failed", description: "Could not change member status." });
        },
      }
    );
  };

  const handleDelete = () => {
    deleteMember.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Member Deleted", description: "The member has been removed from the system." });
          queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          setLocation("/admin");
        },
        onError: () => {
          toast({ variant: "destructive", title: "Deletion Failed", description: "Could not delete member." });
        },
      }
    );
  };

  const onEditSubmit = (values: z.infer<typeof editFormSchema>) => {
    updateMember.mutate(
      {
        id,
        data: {
          ...values,
          designation: values.designation || undefined,
          workplace: values.workplace || undefined,
          photoUrl: values.photoUrl || undefined,
        },
      },
      {
        onSuccess: (updatedMember) => {
          queryClient.setQueryData(getGetMemberQueryKey(id), updatedMember);
          setIsEditDialogOpen(false);
          toast({ title: "Member Updated", description: "Member details have been successfully updated." });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Update Failed", description: "Could not update member details." });
        },
      }
    );
  };

  if (memberLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div><Skeleton className="h-8 w-64 mb-2" /><Skeleton className="h-4 w-40" /></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[420px] w-full rounded-xl" />
          <Skeleton className="h-[420px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-destructive">Member Not Found</h2>
        <p className="text-muted-foreground mt-2 mb-6">This member may have been deleted or doesn't exist.</p>
        <Link href="/admin"><Button>Back to Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">

      {/* ── Header Actions ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{member.name}</h1>
            <p className="text-sm text-muted-foreground">ID: {member.membershipNumber}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Print */}
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Card
          </Button>

          {/* Download */}
          <Button variant="outline" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating…</>
            ) : (
              <><Download className="mr-2 h-4 w-4" />Download PNG</>
            )}
          </Button>

          {/* Edit */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Edit className="mr-2 h-4 w-4" />Edit</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Member</DialogTitle>
                <DialogDescription>Update the member's details below.</DialogDescription>
              </DialogHeader>
              <Form {...editForm}>
                <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4 pt-4">
                  <FormField control={editForm.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Full Name / पूरा नाम</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={editForm.control} name="membershipNumber" render={({ field }) => (
                      <FormItem><FormLabel>Membership No.</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={editForm.control} name="mobile" render={({ field }) => (
                      <FormItem><FormLabel>Mobile Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={editForm.control} name="designation" render={({ field }) => (
                      <FormItem><FormLabel>पद / Designation</FormLabel><FormControl><Input placeholder="e.g. कार्यकर्ता" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={editForm.control} name="workplace" render={({ field }) => (
                      <FormItem><FormLabel>कार्यक्षेत्र / Workplace</FormLabel><FormControl><Input placeholder="e.g. वार्ड 5" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>

                  <FormField control={editForm.control} name="photoUrl" render={({ field }) => (
                    <FormItem className="flex flex-col items-center">
                      <FormLabel>Photo / फोटो (Optional)</FormLabel>
                      <FormControl><PhotoUpload value={field.value || ""} onChange={field.onChange} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={editForm.control} name="address" render={({ field }) => (
                    <FormItem><FormLabel>Address / पता</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                  )} />

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={updateMember.isPending}>
                      {updateMember.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Changes
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Status toggle */}
          <Button
            variant={member.status === "active" ? "destructive" : "default"}
            className={member.status === "suspended" ? "bg-green-600 hover:bg-green-700 text-white" : ""}
            onClick={handleToggleStatus}
            disabled={updateStatus.isPending}
          >
            {updateStatus.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : member.status === "active" ? (
              <><PowerOff className="mr-2 h-4 w-4" />Suspend</>
            ) : (
              <><Power className="mr-2 h-4 w-4" />Activate</>
            )}
          </Button>

          {/* Delete */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete <strong>{member.name}</strong> and invalidate their ID card.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={deleteMember.isPending}>
                  {deleteMember.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete Member"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Left: Card Preview + System Details */}
        <div className="flex flex-col gap-6">
          {/* Screen preview */}
          <div className="print:hidden">
            <h3 className="text-lg font-semibold mb-4">ID Card Preview</h3>
            <MemberCard member={member} />
          </div>

          {/* Print-only: PrintCard displayed at exact dimensions */}
          <div className="hidden print:block">
            <PrintCard ref={printCardRef} member={member} />
          </div>

          <Card className="print:hidden border-t-4 border-t-secondary shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <History className="h-4 w-4" />System Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Created At</p>
                  <p className="text-sm font-medium">{formatDate(member.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Last Updated</p>
                  <p className="text-sm font-medium">{formatDate(member.updatedAt)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Security Hash</p>
                <p className="text-xs font-mono bg-muted p-2 rounded break-all mt-1">{member.hash}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Scan History */}
        <div className="print:hidden">
          <Card className="h-full border-t-4 border-t-primary shadow-md flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />Scan History
                </span>
                <Badge variant="outline">{scans?.length || 0} total scans</Badge>
              </CardTitle>
              <CardDescription>Log of every time this card's QR code was scanned.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {scansLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2"><Skeleton className="h-4 w-[200px]" /><Skeleton className="h-3 w-[150px]" /></div>
                    </div>
                  ))}
                </div>
              ) : scans?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>This card hasn't been scanned yet.</p>
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted before:to-transparent">
                  {scans?.map((scan) => (
                    <div key={scan.id} className="relative flex items-center justify-between group">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-background shrink-0 shadow-sm z-10 ${scan.valid ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                        {scan.valid ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                      </div>
                      <div className="w-[calc(100%-3.5rem)] p-4 rounded-lg border shadow-sm bg-card text-card-foreground ml-4">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-bold text-sm">{scan.valid ? "Verified Successfully" : "Verification Failed"}</div>
                          <time className="text-xs text-muted-foreground">{formatDate(scan.scannedAt)}</time>
                        </div>
                        <div className="text-xs text-muted-foreground space-y-1 mt-2">
                          {scan.ipAddress && <p><span className="font-semibold text-foreground/80">IP:</span> {scan.ipAddress}</p>}
                          {scan.userAgent && <p className="truncate"><span className="font-semibold text-foreground/80">Device:</span> {scan.userAgent}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Hidden PrintCard for html2canvas download ── */}
      <div
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
        aria-hidden="true"
      >
        <PrintCard ref={printCardRef} member={member} />
      </div>
    </div>
  );
}
