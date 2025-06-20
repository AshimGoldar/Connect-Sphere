
"use client";

import * as React from "react"; 
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Loader2, ArrowRight, ArrowLeft, PlusCircle, Trash2, CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { useForm, useFieldArray, Controller, FormProvider as RHFFormProvider, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { cn } from '@/lib/utils';
import type { StudentProfile, AcademicRecord as AcademicRecordType, ExtracurricularActivity as ExtracurricularActivityType } from '@/lib/types';
import { format, parseISO, addYears } from 'date-fns';
import { Slot } from "@radix-ui/react-slot";

const academicRecordSchema = z.object({
  instituteName: z.string().min(1, "Institute name is required"),
  major: z.string().min(1, "Major is required"),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

const extracurricularActivitySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
});

const registerFormSchema = z.object({
  // Core auth fields
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
  
  // Wizard Step 1: Basic Details (Profile)
  aboutMe: z.string().optional(),
  dateOfBirth: z.date({ required_error: "Date of birth is required." }),
  contactNumber: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  linkedinProfile: z.string().url("Invalid URL").optional().or(z.literal('')),
  hobbies: z.string().optional(),

  // Wizard Step 2: Academic Information
  academicRecords: z.array(academicRecordSchema).optional(),
  extracurricularActivities: z.array(extracurricularActivitySchema).optional(),

  // Wizard Step 3: What are you looking for
  lookingForKeywords: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerFormSchema>;

const TOTAL_WIZARD_STEPS = 3;

export function RegisterForm() {
  const { register: authRegister, loading } = useAuth();
  const { toast } = useToast();
  const [registrationStage, setRegistrationStage] = useState<'credentials' | 'wizard'>('credentials');
  const [currentWizardStep, setCurrentWizardStep] = useState(1);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      gender: '',
      email: '',
      password: '',
      confirmPassword: '',
      aboutMe: '',
      dateOfBirth: undefined,
      contactNumber: '',
      state: '',
      country: '',
      linkedinProfile: '',
      hobbies: '',
      academicRecords: [{ instituteName: '', major: '', startDate: undefined, endDate: undefined }],
      extracurricularActivities: [{ title: '', description: '' }],
      lookingForKeywords: '',
    },
  });

  const { fields: academicFields, append: appendAcademic, remove: removeAcademic } = useFieldArray({
    control: form.control,
    name: "academicRecords",
  });

  const { fields: extracurricularFields, append: appendExtracurricular, remove: removeExtracurricular } = useFieldArray({
    control: form.control,
    name: "extracurricularActivities",
  });
  
  const handleCredentialSubmit = async () => {
    const isValid = await form.trigger(["firstName", "lastName", "gender", "email", "password", "confirmPassword"]);
    if (isValid) {
      if (form.getValues("password") !== form.getValues("confirmPassword")) {
        form.setError("confirmPassword", { type: "manual", message: "Passwords do not match" });
        toast({ title: "Validation Error", description: "Passwords do not match.", variant: "destructive" });
        return;
      }
      setRegistrationStage('wizard');
      setCurrentWizardStep(1);
    } else {
      toast({ title: "Validation Error", description: "Please correct the errors in the account credentials.", variant: "destructive" });
    }
  };

  const processWizardNextStep = async () => {
    let fieldsToValidate: (keyof RegisterFormValues | `academicRecords.${number}.instituteName` | `academicRecords.${number}.major` | `extracurricularActivities.${number}.title` | `extracurricularActivities.${number}.description` )[] = [];
    if (currentWizardStep === 1) {
      fieldsToValidate = ["aboutMe", "dateOfBirth", "contactNumber", "state", "country", "linkedinProfile", "hobbies"];
    } else if (currentWizardStep === 2) {
      // For arrays, trigger validation for each item. This is a simplified approach.
      // For more granular control, you might iterate and trigger specific array item fields.
      fieldsToValidate = ["academicRecords", "extracurricularActivities"];
      form.getValues("academicRecords")?.forEach((_, index) => {
        fieldsToValidate.push(`academicRecords.${index}.instituteName`);
        fieldsToValidate.push(`academicRecords.${index}.major`);
      });
      form.getValues("extracurricularActivities")?.forEach((_, index) => {
        fieldsToValidate.push(`extracurricularActivities.${index}.title`);
        fieldsToValidate.push(`extracurricularActivities.${index}.description`);
      });
    }
    
    const isValid = fieldsToValidate.length > 0 ? await form.trigger(fieldsToValidate as any) : true;
    
    if (isValid) {
      if (currentWizardStep < TOTAL_WIZARD_STEPS) {
        setCurrentWizardStep(prev => prev + 1);
      }
    } else {
        toast({
            title: "Validation Error",
            description: "Please correct the errors in the current step before proceeding.",
            variant: "destructive",
        });
    }
  };

  const processWizardPrevStep = () => {
    if (currentWizardStep > 1) {
      setCurrentWizardStep(prev => prev - 1);
    }
  };

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      const studentProfileData: Partial<StudentProfile> = {
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        aboutMe: data.aboutMe,
        dateOfBirth: data.dateOfBirth ? format(data.dateOfBirth, 'yyyy-MM-dd') : undefined,
        contactNumber: data.contactNumber,
        state: data.state,
        country: data.country,
        linkedinProfile: data.linkedinProfile,
        hobbies: data.hobbies,
        academicRecords: data.academicRecords?.map(ar => ({
            id: crypto.randomUUID(), 
            instituteName: ar.instituteName,
            major: ar.major,
            startDate: ar.startDate instanceof Date ? format(ar.startDate, 'yyyy-MM-dd') : undefined,
            endDate: ar.endDate instanceof Date ? format(ar.endDate, 'yyyy-MM-dd') : undefined,
        })) as AcademicRecordType[] || [],
        extracurricularActivities: data.extracurricularActivities?.map(ea => ({
            ...ea,
            id: crypto.randomUUID(), 
        })) as ExtracurricularActivityType[] || [],
        lookingForKeywords: data.lookingForKeywords,
      };
      
      await authRegister(data.email, data.password, studentProfileData);
      toast({
        title: 'Registration Successful!',
        description: "You've been successfully registered and logged in.",
      });
    } catch (error) {
      toast({
        title: 'Registration Failed',
        description: (error as Error).message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    }
  };
  

  return (
    <Card className="w-full max-w-2xl shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="font-headline text-base">Create Your ConnectSphere Account</CardTitle>
        {registrationStage === 'credentials' && (
          <CardDescription>Please provide your account credentials to get started.</CardDescription>
        )}
        {registrationStage === 'wizard' && (
          <CardDescription>Profile Setup: Step {currentWizardStep} of {TOTAL_WIZARD_STEPS}</CardDescription>
        )}
      </CardHeader>
      <RHFFormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {registrationStage === 'credentials' && (
              <section id="credentials-step" className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl><Input placeholder="John" {...field} disabled={loading} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl><Input placeholder="Doe" {...field} disabled={loading} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                          <FormControl>
                              <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                              <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                          </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" placeholder="user@example.com" {...field} disabled={loading} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl><Input type="password" placeholder="••••••••" {...field} disabled={loading} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl><Input type="password" placeholder="••••••••" {...field} disabled={loading} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </section>
            )}

            {registrationStage === 'wizard' && (
              <>
                {currentWizardStep === 1 && (
                  <section id="wizard-step-1-basic-details" className="space-y-3">
                    <h3 className="text-sm font-medium text-primary border-b pb-1 mb-3">Personal Information</h3>
                    <FormField control={form.control} name="aboutMe" render={({ field }) => (
                      <FormItem>
                        <FormLabel>About Me</FormLabel>
                        <FormControl><Textarea placeholder="Tell us a little about yourself..." {...field} disabled={loading} rows={3}/></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                     <FormField
                        control={form.control}
                        name="dateOfBirth"
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Date of Birth</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                      <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            disabled={loading}
                                            id={`${field.name}-trigger`}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                      </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={(date) => { field.onChange(date); const popoverTrigger = document.getElementById(field.name + '-trigger'); if(popoverTrigger) popoverTrigger.focus(); }}
                                            disabled={(date) => date > new Date() || date < new Date("1900-01-01") || loading }
                                            initialFocus
                                            fromYear={new Date().getFullYear() - 100}
                                            toYear={new Date().getFullYear()}
                                        />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField control={form.control} name="contactNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Number</FormLabel>
                        <FormControl><Input type="tel" placeholder="e.g., +1 555 123 4567" {...field} disabled={loading} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <FormField control={form.control} name="state" render={({ field }) => (
                        <FormItem>
                          <FormLabel>State / Province</FormLabel>
                          <FormControl><Input placeholder="e.g., California" {...field} disabled={loading} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="country" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl><Input placeholder="e.g., USA" {...field} disabled={loading} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="linkedinProfile" render={({ field }) => (
                      <FormItem>
                        <FormLabel>LinkedIn Profile URL (Optional)</FormLabel>
                        <FormControl><Input type="url" placeholder="https://linkedin.com/in/yourprofile" {...field} disabled={loading} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="hobbies" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hobbies (comma-separated, optional)</FormLabel>
                        <FormControl><Textarea placeholder="e.g., Reading, Coding, Hiking" {...field} disabled={loading} rows={2}/></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </section>
                )}
                {currentWizardStep === 2 && (
                  <section id="wizard-step-2-academic-info" className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                          <h3 className="text-sm font-medium text-primary">Academic Information</h3>
                          <Button type="button" variant="outline" size="sm" onClick={() => appendAcademic({ instituteName: '', major: '', startDate: undefined, endDate: undefined })} disabled={loading}>
                              <PlusCircle className="mr-2 h-4 w-4" /> Add Academic Record
                          </Button>
                      </div>
                      {academicFields.map((field, index) => (
                        <Card key={field.id} className="p-3 mb-3 space-y-2 border-dashed">
                           <FormField control={form.control} name={`academicRecords.${index}.instituteName`} render={({ field: itemField }) => (
                            <FormItem>
                              <FormLabel>Institute Name</FormLabel>
                              <FormControl><Input placeholder="e.g., Stanford University" {...itemField} disabled={loading} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name={`academicRecords.${index}.major`} render={({ field: itemField }) => (
                            <FormItem>
                              <FormLabel>Major / Degree</FormLabel>
                              <FormControl><Input placeholder="e.g., B.S. Computer Science" {...itemField} disabled={loading} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <div className="grid grid-cols-2 gap-3">
                            <FormField control={form.control} name={`academicRecords.${index}.startDate`} render={({ field: itemField }) => (
                               <FormItem className="flex flex-col">
                                <FormLabel>Start Date</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                     <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn("w-full justify-start text-left font-normal", !itemField.value && "text-muted-foreground")}
                                            disabled={loading}
                                            id={`${itemField.name}-trigger-${index}`}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {itemField.value ? format(new Date(itemField.value), "PPP") : <span>Pick a date</span>}
                                        </Button>
                                     </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={itemField.value ? new Date(itemField.value) : undefined}
                                            onSelect={(date) => {itemField.onChange(date); const popoverTrigger = document.getElementById(`${itemField.name}-trigger-${index}`); if(popoverTrigger) popoverTrigger.focus();}}
                                            disabled={(date) => date > addYears(new Date(), 10) || date < addYears(new Date(), -70) || loading}
                                            initialFocus
                                            fromYear={new Date().getFullYear() - 70}
                                            toYear={new Date().getFullYear() + 10}
                                        />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField control={form.control} name={`academicRecords.${index}.endDate`} render={({ field: itemField }) => (
                               <FormItem className="flex flex-col">
                                <FormLabel>End Date (or Expected)</FormLabel>
                                 <Popover>
                                    <PopoverTrigger asChild>
                                      <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn("w-full justify-start text-left font-normal", !itemField.value && "text-muted-foreground")}
                                            disabled={loading}
                                            id={`${itemField.name}-trigger-${index}`}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {itemField.value ? format(new Date(itemField.value), "PPP") : <span>Pick a date</span>}
                                        </Button>
                                      </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={itemField.value ? new Date(itemField.value) : undefined}
                                            onSelect={(date) => {itemField.onChange(date); const popoverTrigger = document.getElementById(`${itemField.name}-trigger-${index}`); if(popoverTrigger) popoverTrigger.focus();}}
                                             disabled={(date) => date > addYears(new Date(), 15) || date < addYears(new Date(), -70) || loading}
                                            initialFocus
                                            fromYear={new Date().getFullYear() - 70}
                                            toYear={new Date().getFullYear() + 15}
                                        />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )} />
                          </div>
                          <Button type="button" variant="destructive" size="sm" onClick={() => removeAcademic(index)} disabled={loading || academicFields.length <=1} className="mt-1">
                            <Trash2 className="mr-1 h-3 w-3" /> Remove
                          </Button>
                        </Card>
                      ))}
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                          <h3 className="text-sm font-medium text-primary pt-4">Extra Curricular Activities</h3>
                          <Button type="button" variant="outline" size="sm" onClick={() => appendExtracurricular({ title: '', description: '' })} disabled={loading}>
                              <PlusCircle className="mr-2 h-4 w-4" /> Add Activity
                          </Button>
                      </div>
                      {extracurricularFields.map((field, index) => (
                        <Card key={field.id} className="p-3 mb-3 space-y-2 border-dashed">
                          <FormField control={form.control} name={`extracurricularActivities.${index}.title`} render={({ field: itemField }) => (
                            <FormItem>
                              <FormLabel>Activity Title</FormLabel>
                              <FormControl><Input placeholder="e.g., President of Coding Club" {...itemField} disabled={loading}/></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name={`extracurricularActivities.${index}.description`} render={({ field: itemField }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl><Textarea placeholder="Describe your role and achievements" rows={2} {...itemField} disabled={loading}/></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <Button type="button" variant="destructive" size="sm" onClick={() => removeExtracurricular(index)} disabled={loading || extracurricularFields.length <= 1} className="mt-1">
                            <Trash2 className="mr-1 h-3 w-3" /> Remove
                          </Button>
                        </Card>
                      ))}
                    </div>
                  </section>
                )}
                {currentWizardStep === 3 && (
                  <section id="wizard-step-3-looking-for" className="space-y-3">
                    <h3 className="text-sm font-medium text-primary border-b pb-1 mb-3">What are you looking for?</h3>
                    <FormField control={form.control} name="lookingForKeywords" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Keywords (comma-separated)</FormLabel>
                        <FormControl><Textarea placeholder="e.g., Career Guidance, College Information, AI/ML, Startup Advice" {...field} disabled={loading} rows={3}/></FormControl>
                        <FormDescription>Help mentors understand what kind of guidance you need.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </section>
                )}
              </>
            )}
          </CardContent>
          <CardFooter className="pt-4">
            {registrationStage === 'credentials' && (
              <div className="flex flex-col items-center gap-3 w-full">
                <Button type="button" onClick={handleCredentialSubmit} disabled={loading} className="w-full">
                  Create Account & Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="link" size="sm" asChild className="p-0 h-auto text-xs" disabled={loading}>
                   <Link href="/login">Already have an account? Login</Link>
                </Button>
              </div>
            )}
            {registrationStage === 'wizard' && (
              <div className="flex justify-between w-full">
                {currentWizardStep > 1 ? (
                  <Button type="button" variant="outline" onClick={processWizardPrevStep} disabled={loading}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                  </Button>
                ) : <div></div>}
                
                {currentWizardStep < TOTAL_WIZARD_STEPS ? (
                  <Button type="button" onClick={processWizardNextStep} disabled={loading}>
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={async () => {
                      const isValid = await form.trigger(); // Validate all fields in the form
                      if (isValid) {
                        onSubmit(form.getValues()); // If all valid, call onSubmit with current form values
                      } else {
                        // Attempt to focus on the first field with an error
                        const errors = form.formState.errors;
                        const firstErrorField = Object.keys(errors)[0] as keyof RegisterFormValues | undefined;
                        
                        if (firstErrorField) {
                            // Check if the error is in an array field
                            if (firstErrorField.startsWith("academicRecords") || firstErrorField.startsWith("extracurricularActivities")) {
                                // For array fields, focusing is more complex, so we'll rely on RHF's error messages
                            } else {
                                const fieldElement = document.querySelector(`[name="${firstErrorField}"]`) as HTMLElement;
                                if (fieldElement) {
                                    fieldElement.focus();
                                }
                            }
                        }
                        toast({
                          title: "Validation Error",
                          description: "Please review the form for errors. Some fields might be invalid.",
                          variant: "destructive",
                        });
                      }
                    }}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                    Complete Registration
                  </Button>
                )}
              </div>
            )}
          </CardFooter>
        </form>
      </RHFFormProvider>
      {registrationStage === 'wizard' && (
         <CardFooter className="text-center block pt-2 pb-4">
           <Button variant="link" size="sm" asChild className="p-0 h-auto text-xs" disabled={loading}>
              <Link href="/login">Already have an account? Login</Link>
            </Button>
        </CardFooter>
      )}
    </Card>
  );
}

const Form = RHFFormProvider; 

const FormItemContext = React.createContext<{ id: string, name?: string } | undefined>(undefined);

const FormField = <
  TFieldValues extends z.ZodType<any, any, any> = z.ZodType<any, any, any>,
  TName extends keyof z.infer<TFieldValues> = keyof z.infer<TFieldValues>
>({
  control,
  name,
  render,
}: {
  control: ReturnType<typeof useForm<z.infer<TFieldValues>>>['control'];
  name: TName;
  render: ({ field }: { field: ReturnType<ReturnType<typeof useForm<z.infer<TFieldValues>>>['control']['register']> extends (name: TName) => any ? ReturnType<ReturnType<typeof useForm<z.infer<TFieldValues>>>['control']['register']> : any }) => React.ReactElement;
}) => {
  const id = React.useId();
  const contextValue = React.useMemo(() => ({ id, name: name as string }), [id, name]);
  return (
    <FormItemContext.Provider value={contextValue}>
      <Controller
        control={control}
        name={name as any}
        render={render as any}
      />
    </FormItemContext.Provider>
  );
};


const FormItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => {
    const id = React.useId();
    // If FormField is used, FormItemContext already provides id and name.
    // If FormItem is used directly, it generates its own id.
    const existingContext = React.useContext(FormItemContext);
    const contextValue = React.useMemo(() => ({ 
        id: existingContext?.id || id, 
        name: existingContext?.name 
    }), [existingContext, id]);
    
    return (
      <FormItemContext.Provider value={contextValue}>
        <div ref={ref} className={cn("space-y-1.5", className)} {...props} />
      </FormItemContext.Provider>
    );
});
FormItem.displayName = "FormItem";


const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => {
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();
  const fieldName = itemContext?.name || '';
  let error;
  if (fieldName) {
      try {
          const fieldState = getFieldState(fieldName, formState);
          error = fieldState.error;
      } catch (e) { /* ignore */ }
  }
  return (
    <Label
      ref={ref}
      htmlFor={itemContext?.id}
      className={cn(error && "text-destructive", className)}
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";


const FormControl = React.forwardRef<React.ElementRef<typeof Slot>, React.ComponentPropsWithoutRef<typeof Slot>>(({ ...props }, ref) => {
    const itemContext = React.useContext(FormItemContext);
    const { getFieldState, formState } = useFormContext();
    const fieldName = itemContext?.name || '';
    let error;
     if (fieldName) {
        try {
            const fieldState = getFieldState(fieldName, formState);
            error = fieldState.error;
        } catch (e) { /* ignore */ }
    }

    return <Slot 
      ref={ref} 
      id={itemContext?.id} 
      aria-describedby={!error ? `${itemContext?.id}-description` : `${itemContext?.id}-description ${itemContext?.id}-message`} 
      aria-invalid={!!error} 
      {...props} />;
});
FormControl.displayName = "FormControl";


const FormMessage = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, children, ...props }, ref) => {
    const itemContext = React.useContext(FormItemContext);
    const { getFieldState, formState } = useFormContext(); 
    const fieldName = itemContext?.name || '';
    let message = children;

    if (!children && itemContext && fieldName) { 
        try {
            const fieldState = getFieldState(fieldName, formState);
            if (fieldState.error) {
                message = fieldState.error.message;
            }
        } catch (e) { /* ignore if field not found */ }
    }

    return message ? <p ref={ref} id={`${itemContext?.id}-message`} className={cn("text-xs font-medium text-destructive", className)} {...props}>{message as React.ReactNode}</p> : null;
});
FormMessage.displayName = "FormMessage";

const FormDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, children, ...props }, ref) => {
  const itemContext = React.useContext(FormItemContext);
  const id = itemContext ? `${itemContext.id}-description` : undefined;
  return children ? <p ref={ref} id={id} className={cn("text-xs text-muted-foreground", className)} {...props}>{children}</p> : null;
});
FormDescription.displayName = "FormDescription";

export { Form, FormItem, FormControl, FormDescription, FormMessage, FormField };

    