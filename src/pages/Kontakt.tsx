import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, Loader2, CheckCircle, Mail, Phone, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { LandingLayout } from "@/components/landing/LandingLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Charcoal color palette for neutral pages
const CHARCOAL = {
  deep: "hsl(220 15% 15%)",
  mid: "hsl(220 10% 25%)",
  muted: "hsl(220 10% 22%)",
  bgLight: "hsl(220 15% 15% / 0.05)",
  bgMedium: "hsl(220 15% 15% / 0.08)",
  border: "hsl(220 15% 15% / 0.1)",
};

const Kontakt = () => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const heroAnimation = useScrollAnimation(0.1);
  const formAnimation = useScrollAnimation(0.1);
  const contactInfoAnimation = useScrollAnimation(0.1);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form schema with validation
  const formSchema = z.object({
    name: z.string()
      .trim()
      .min(2, { message: t('contactPage.form.errorName') })
      .max(100, { message: t('contactPage.form.errorName') }),
    email: z.string()
      .trim()
      .email({ message: t('contactPage.form.errorEmail') })
      .max(255, { message: t('contactPage.form.errorEmail') }),
    phone: z.string()
      .trim()
      .max(20)
      .optional()
      .or(z.literal('')),
    message: z.string()
      .trim()
      .min(10, { message: t('contactPage.form.errorMessage') })
      .max(2000, { message: t('contactPage.form.errorMessage') }),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    try {
      const { data: response, error } = await supabase.functions.invoke("contact-form", {
        body: {
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          message: data.message,
        },
        headers: {
          "Accept-Language": i18n.language,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      setIsSuccess(true);
      form.reset();
      toast({
        title: t('contactPage.form.successTitle'),
        description: t('contactPage.form.success'),
      });
    } catch (err) {
      console.error("Contact form error:", err);
      toast({
        title: t('common.error'),
        description: t('contactPage.form.errorSubmit'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LandingLayout variant="neutral" hideFooterCTA>
      {/* Hero Section */}
      <section className="pt-28 pb-12 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={heroAnimation.ref}
            className={cn(
              "max-w-4xl mx-auto text-center transition-all duration-700",
              heroAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Badge */}
            <div className="mb-8">
              <span 
                className="inline-block text-sm font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full border"
                style={{ 
                  backgroundColor: CHARCOAL.bgLight, 
                  color: CHARCOAL.deep,
                  borderColor: CHARCOAL.border 
                }}
              >
                {t('contactPage.badge')}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6">
              {t('contactPage.title')}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('contactPage.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Form and Contact Info Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-12">
            {/* Contact Form */}
            <div 
              ref={formAnimation.ref}
              className={cn(
                "lg:col-span-3 transition-all duration-700 delay-100",
                formAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              )}
            >
              <div className="soft-card p-8 md:p-10">
                {isSuccess ? (
                  <div className="text-center py-12">
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                      style={{ backgroundColor: CHARCOAL.bgLight }}
                    >
                      <CheckCircle className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {t('contactPage.form.successTitle')}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {t('contactPage.form.success')}
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsSuccess(false)}
                    >
                      {t('contactPage.form.sendAnother')}
                    </Button>
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('contactPage.form.nameLabel')}</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder={t('contactPage.form.namePlaceholder')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {t('contactPage.form.emailLabel')} <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="email"
                                placeholder={t('contactPage.form.emailPlaceholder')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('contactPage.form.phoneLabel')}</FormLabel>
                            <FormControl>
                              <Input 
                                type="tel"
                                placeholder={t('contactPage.form.phonePlaceholder')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('contactPage.form.messageLabel')}</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder={t('contactPage.form.messagePlaceholder')}
                                className="min-h-[150px] resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t('contactPage.form.sending')}
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            {t('contactPage.form.submit')}
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div 
              ref={contactInfoAnimation.ref}
              className={cn(
                "lg:col-span-2 transition-all duration-700 delay-200",
                contactInfoAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              )}
            >
              <div className="space-y-6">
                <div className="soft-card p-6">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: CHARCOAL.bgLight }}
                  >
                    <Mail className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {t('contactPage.info.emailTitle')}
                  </h3>
                  <a 
                    href={`mailto:${t('contactPage.info.emailAddress')}`}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t('contactPage.info.emailAddress')}
                  </a>
                </div>

                <div className="soft-card p-6">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: CHARCOAL.bgLight }}
                  >
                    <Phone className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {t('contactPage.info.phoneTitle')}
                  </h3>
                  <span className="text-muted-foreground">
                    {t('contactPage.info.phoneNumber')}
                  </span>
                </div>

                <div className="soft-card p-6">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: CHARCOAL.bgLight }}
                  >
                    <MapPin className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {t('contactPage.info.addressTitle')}
                  </h3>
                  <span className="text-muted-foreground">
                    {t('contactPage.info.addressText')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default Kontakt;
