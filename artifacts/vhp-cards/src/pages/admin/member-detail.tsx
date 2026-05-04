import { useState, useRef } from "react";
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
  getListScansQueryKey,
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
import { MemberCard } from "@/components/member-card";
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
  Upload,
  X,
  UserCircle
} from "lucide-react";

function PhotoUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      alert("Sirf PNG ya JPG photo upload karein.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      onChange((ev.target?.result as string) || "");
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="w-24 h-28 bg-muted rounded-md overflow-hidden border-2 border-dashed border-primary/40 flex items-center justify-center cursor-pointer hover:border-primary transition-colors"
        onClick={() => inputRef.current?.click()}
      >
        {value ? (
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <UserCircle className="w-8 h-8" />
            <span className="text-xs text-center px-1">Click to upload</span>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          <Upload className="w-4 h-4 mr-1" />
          {value ? "Change" : "Upload"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
      <p className="text-[11px] text-muted-foreground">PNG ya JPG</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

const editFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  membershipNumber: z.string().min(1, "Membership number is required."),
  mobile: z.string().min(10, "Mobile number must be at least 10 digits."),
  address: z.string().min(5, "Address must be at least 5 characters."),
  photoUrl: z.string().optional(),
});

export default function AdminMemberDetail({ params }: { params: { id: string } }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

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
      photoUrl: member?.photoUrl || "",
    },
  });

  const handlePrint = () => {
    window.print();
  };

  const handleToggleStatus = () => {
    if (!member) return;
    const newStatus = member.status === "active" ? "suspended" : "active";
    
    updateStatus.mutate(
      { id, data: { status: newStatus } },
      {
        onSuccess: (updatedMember) => {
          queryClient.setQueryData(getGetMemberQueryKey(id), updatedMember);
          toast({
            title: "Status Updated",
            description: `Member has been ${newStatus === 'active' ? 'activated' : 'suspended'}.`,
          });
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Could not change member status.",
          });
        }
      }
    );
  };

  const handleDelete = () => {
    deleteMember.mutate(
      { id },
      {
        onSuccess: () => {
          toast({
            title: "Member Deleted",
            description: "The member has been removed from the system.",
          });
          queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          setLocation("/admin");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Deletion Failed",
            description: "Could not delete member.",
          });
        }
      }
    );
  };

  const onEditSubmit = (values: z.infer<typeof editFormSchema>) => {
    updateMember.mutate(
      { id, data: values },
      {
        onSuccess: (updatedMember) => {
          queryClient.setQueryData(getGetMemberQueryKey(id), updatedMember);
          setIsEditDialogOpen(false);
          toast({
            title: "Member Updated",
            description: "Member details have been successfully updated.",
          });
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Could not update member details.",
          });
        }
      }
    );
  };

  if (memberLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-destructive">Member Not Found</h2>
        <p className="text-muted-foreground mt-2 mb-6">This member may have been deleted or doesn't exist.</p>
        <Link href="/admin">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{member.name}</h1>
            <p className="text-sm text-muted-foreground">ID: {member.membershipNumber}</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Card
          </Button>

          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Edit Member</DialogTitle>
                <DialogDescription>
                  Update the member's details below.
                </DialogDescription>
              </DialogHeader>
              <Form {...editForm}>
                <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={editForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name / पूरा नाम</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={editForm.control}
                      name="membershipNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Membership No.</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="mobile"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile Number</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={editForm.control}
                    name="photoUrl"
                    render={({ field }) => (
                      <FormItem className="col-span-2 flex flex-col items-center">
                        <FormLabel>Photo / फोटो (Optional)</FormLabel>
                        <FormControl>
                          <PhotoUpload value={field.value || ""} onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address / पता</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateMember.isPending}>
                      {updateMember.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Changes
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Button 
            variant={member.status === 'active' ? 'destructive' : 'default'}
            className={member.status === 'suspended' ? 'bg-green-600 hover:bg-green-700 text-white' : ''}
            onClick={handleToggleStatus}
            disabled={updateStatus.isPending}
          >
            {updateStatus.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : member.status === 'active' ? (
              <><PowerOff className="mr-2 h-4 w-4" /> Suspend</>
            ) : (
              <><Power className="mr-2 h-4 w-4" /> Activate</>
            )}
          </Button>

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
                  This action cannot be undone. This will permanently delete <strong>{member.name}</strong> from the system and invalidate their ID card.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDelete} 
                  className="bg-destructive hover:bg-destructive/90"
                  disabled={deleteMember.isPending}
                >
                  {deleteMember.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete Member"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card Preview Column */}
        <div className="flex flex-col gap-6">
          <div className="print:block">
            <h3 className="text-lg font-semibold mb-4 print:hidden">ID Card Preview</h3>
            <MemberCard member={member} />
          </div>

          <Card className="print:hidden border-t-4 border-t-secondary shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <History className="h-4 w-4" />
                System Details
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
                <p className="text-xs text-muted-foreground uppercase font-semibold">Security Hash (Internal)</p>
                <p className="text-xs font-mono bg-muted p-2 rounded break-all mt-1">{member.hash}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scan History Column */}
        <div className="print:hidden">
          <Card className="h-full border-t-4 border-t-primary shadow-md flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Scan History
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
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-3 w-[150px]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : scans?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>This card hasn't been scanned yet.</p>
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted before:to-transparent">
                  {scans?.map((scan, i) => (
                    <div key={scan.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10 ${scan.valid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {scan.valid ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-lg border shadow-sm bg-card text-card-foreground">
                        <div className="flex items-center justify-between space-x-2 mb-1">
                          <div className="font-bold text-sm">
                            {scan.valid ? "Verified Successfully" : "Verification Failed"}
                          </div>
                          <time className="text-xs font-medium text-muted-foreground">
                            {formatDate(scan.scannedAt)}
                          </time>
                        </div>
                        <div className="text-xs text-muted-foreground space-y-1 mt-2">
                          {scan.ipAddress && (
                            <p><span className="font-semibold text-foreground/80">IP:</span> {scan.ipAddress}</p>
                          )}
                          {scan.userAgent && (
                            <p className="truncate" title={scan.userAgent}>
                              <span className="font-semibold text-foreground/80">Device:</span> {scan.userAgent}
                            </p>
                          )}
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
    </div>
  );
}
