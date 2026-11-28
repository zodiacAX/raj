'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BlurFade } from '@/components/ui/blur-fade';
import { BrandLogo } from '@/components/ui/brand-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { Textarea } from '@/components/ui/textarea';
import { COMPANY_INFO, ENQUIRY_SERVICES } from '@/data/mcs-content';
import { submitEnquiry, trackAnalyticsEvent } from '@/lib/api';

const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || val.replace(/\D/g, '').length >= 10,
      'Please enter at least 10 digits or leave blank'
    ),
  service: z.string().min(1, 'Please select a service'),
  message: z.string().trim().min(5, 'Please briefly describe your requirement').max(1200),
  botField: z.string().optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

export function ContactSection({
  preselectedService,
  preselectedNote,
}: {
  preselectedService?: string;
  preselectedNote?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [serverFeedback, setServerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      service: '',
      message: '',
      botField: '',
    },
  });

  useEffect(() => {
    if (preselectedService) {
      setValue('service', preselectedService, { shouldValidate: true });
    }
    if (preselectedNote) {
      setValue('message', `I would like to enquire about: ${preselectedNote}`, {
        shouldValidate: true,
      });
    }
  }, [preselectedService, preselectedNote, setValue]);

  const messageValue = watch('message') ?? '';

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY_INFO.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const onSubmit = async (values: EnquiryValues) => {
    setServerFeedback(null);
    try {
      const res = await submitEnquiry({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        service: values.service,
        message: values.message,
        botField: values.botField ?? '',
      });
      trackAnalyticsEvent('enquiry_submit');
      reset();
      setServerFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setServerFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Submission failed. Please call or WhatsApp us.',
      });
    }
  };

  return (
    <section id="contact" className="border-t border-border py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-accent">Book a Consultation</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Start a conversation with our team
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Share your requirement below or connect directly by phone, email, or WhatsApp.
            </p>
          </div>
        </BlurFade>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-3.5">
                <BrandLogo size="md" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {COMPANY_INFO.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{COMPANY_INFO.tagline}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <span className="block text-xs font-semibold text-muted-foreground">
                      Office Address
                    </span>
                    <p className="mt-0.5 text-xs leading-relaxed text-foreground">
                      {COMPANY_INFO.address}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={copyAddress}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy Address'}
                      </button>
                      <a
                        href={COMPANY_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-foreground hover:text-accent hover:underline"
                      >
                        View on Maps ↗
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackAnalyticsEvent('phone_click')}
                    className="font-medium text-foreground hover:text-accent"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    onClick={() => trackAnalyticsEvent('email_click')}
                    className="font-medium text-foreground hover:text-accent"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button asChild variant="outline" size="sm" className="rounded-lg">
                  <a
                    href={COMPANY_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackAnalyticsEvent('whatsapp_click')}
                  >
                    <MessageCircle className="mr-1.5 h-3.5 w-3.5 text-accent" /> WhatsApp ↗
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm" className="rounded-lg">
                  <a href={COMPANY_INFO.phoneHref}>Call Office</a>
                </Button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
              <iframe
                title="MCS Office Location Map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={COMPANY_INFO.mapsEmbedUrl}
                className="h-52 w-full border-0"
              />
            </div>
          </div>

          <form
            id="enquiry"
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="font-display text-xl font-semibold text-foreground">Send an Enquiry</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Please do not include passwords, OTPs, bank credentials, or sensitive identity
              numbers.
            </p>

            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              {...register('botField')}
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-name" className="block text-xs font-medium text-muted-foreground">
                  Full name *
                </label>
                <Input
                  id="enq-name"
                  placeholder="Your full name"
                  className="mt-1.5"
                  {...register('fullName')}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-email" className="block text-xs font-medium text-muted-foreground">
                  Email address *
                </label>
                <Input
                  id="enq-email"
                  type="email"
                  placeholder="you@example.com"
                  className="mt-1.5"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-phone" className="block text-xs font-medium text-muted-foreground">
                  Phone number (optional)
                </label>
                <Input
                  id="enq-phone"
                  type="tel"
                  placeholder="+91 99203 10129"
                  className="mt-1.5"
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-service" className="block text-xs font-medium text-muted-foreground">
                  Service required *
                </label>
                <select
                  id="enq-service"
                  className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  {...register('service')}
                >
                  <option value="">Select a service</option>
                  {ENQUIRY_SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
                {errors.service && (
                  <p className="mt-1 text-xs text-red-600">{errors.service.message}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground">
                <label htmlFor="enq-msg" className="font-medium">
                  Requirement summary *
                </label>
                <span className="tabular-nums">{messageValue.length} / 1200</span>
              </div>
              <Textarea
                id="enq-msg"
                placeholder="Tell us briefly how we can help..."
                className="mt-1.5 min-h-[130px]"
                {...register('message')}
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
              )}
            </div>

            {serverFeedback && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-4 rounded-xl border p-3.5 text-xs font-medium ${
                  serverFeedback.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
                }`}
              >
                {serverFeedback.text}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="text-[11px] text-muted-foreground">
                Protected by server-side validation & rate limiting.
              </span>
              <MagneticButton>
                <ShimmerButton
                  type="submit"
                  disabled={isSubmitting}
                  shimmerColor="#FDBA74"
                  background="linear-gradient(135deg, #00429D 0%, #EA580C 100%)"
                  borderRadius="0.5rem"
                  className="h-11 px-6 text-sm font-semibold text-white"
                >
                  {isSubmitting ? 'Sending…' : 'Submit Enquiry'}
                </ShimmerButton>
              </MagneticButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
