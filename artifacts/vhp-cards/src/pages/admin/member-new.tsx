import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateMember } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, UserPlus } from "lucide-react";
import { Link } from "wouter";
import { PhotoUpload } from "@/components/photo-upload";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  membershipNumber: z.string().min(1, "Membership number is required."),
  mobile: z.string().min(10, "Mobile number must be at least 10 digits."),
  address: z.string().min(5, "Address must be at least 5 characters."),
  designation: z.string().optional(),
  workplace: z.string().optional(),
  photoUrl: z.string().optional(),
});

export default function AdminMemberNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMember = useCreateMember();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      membershipNumber: "",
      mobile: "",
      address: "",
      designation: "",
      workplace: "",
      photoUrl: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createMember.mutate(
      {
        data: {
          ...values,
          photoUrl: values.photoUrl || undefined,
          designation: values.designation || undefined,
          workplace: values.workplace || undefined,
        },
      },
      {
        onSuccess: (member) => {
          toast({
            title: "Member Created Successfully",
            description: `${member.name} has been added to the system.`,
          });
          setLocation(`/admin/members/${member.id}`);
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Error Creating Member",
            description: "An unexpected error occurred. Please try again.",
          });
        },
      }
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Member</h1>
          <p className="text-muted-foreground">Register a new Bajrang Dal member and generate their digital ID card.</p>
        </div>
      </div>

      <Card className="shadow-md border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Member Information
          </CardTitle>
          <CardDescription>
            Enter the member's details carefully. These will appear on their official digital ID card.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Photo Upload */}
                <div className="flex flex-col items-center justify-start pt-6">
                  <FormField
                    control={form.control}
                    name="photoUrl"
                    render={({ field }) => (
                      <FormItem className="flex flex-col items-center">
                        <FormLabel className="mb-2">Photo / फोटो</FormLabel>
                        <FormControl>
                          <PhotoUpload value={field.value || ""} onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Other Fields */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name / पूरा नाम *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="membershipNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Membership No. / सदस्यता क्रमांक *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. BD-TAR-2024-004" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="designation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>पद / Designation</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. कार्यकर्ता, संयोजक..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="workplace"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>कार्यक्षेत्र / Workplace</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. वार्ड 5, Taradehi Block..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile Number / मोबाइल नंबर *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter 10-digit mobile number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Full Address / पूरा पता *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter complete residential address"
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button
                  type="submit"
                  size="lg"
                  disabled={createMember.isPending}
                  className="w-full sm:w-auto"
                >
                  {createMember.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Member...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-5 w-5" />
                      Register Member & Generate Card
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
