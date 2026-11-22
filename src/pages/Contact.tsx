import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useId,
} from "react";
import { Head as Helmet } from 'vite-react-ssg';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  m as motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  Send,
  Mail,
  MapPin,
  Clock,
  Instagram,
  Loader2,
  Phone,
  Tag,
} from "lucide-react";
import { IconClose, IconChevronDown, IconCheck } from "../components/PremiumIcons";
import { Link, useSearchParams } from "react-router-dom";

import { useLanguage, withLang } from "../i18n/LanguageContext";
import { sendContact } from "../lib/contactSubmit";
import { canonicalUrl, hreflangLinks, organizationSchema, breadcrumbSchema } from "../utils/seo";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

import SectionHeader from "../components/SectionHeader";
import { PhoneField } from "../components/PhoneField";


import "./Contact.css";
import { trackOnce } from "../lib/analytics";
import "./PhoneSelector.css";

const SITE_URL = "https://noma.md";
// era `/og-contact.jpg` — fișier inexistent (404 la partajare); repointat
// spre og-image.jpg, singura poză de partajare care există real în public/.
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const FORM_FIELDS = ["name", "phone"] as const; /* mesajul e opțional (2026-11-20), nu intră în progres */

export interface PackageItem {
  id: string;
  category: "services";
  label: {
    ro: string;
    en: string;
    ru: string;
  };
}

const PACKAGES: PackageItem[] = [
  {
    id: "basic",
    category: "services",
    label: {
      ro: "Pachet Basic: Design Interior (17€/m²)",
      en: "Basic Package: Interior Design (17€/m²)",
      ru: "Пакет Basic: Дизайн Интерьера (17€/м²)"
    }
  },
  {
    id: "tehnic",
    category: "services",
    label: {
      ro: "Pachet Tehnic: Design Interior Complet (28€/m²)",
      en: "Technical Package: Complete Interior Design (28€/m²)",
      ru: "Пакет Tehnic: Полный Дизайн Интерьера (28€/м²)"
    }
  },
  {
    id: "signature",
    category: "services",
    label: {
      ro: "Pachet Signature: Design Rezidențial Premium (37€/m²)",
      en: "Signature Package: Premium Residential Design (37€/m²)",
      ru: "Пакет Signature: Премиум Жилой Дизайн (37€/м²)"
    }
  },
];

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;
const LUXURY_Y = 52;
const LUXURY_BLUR = "6px";

const SPRING_UI = { type: "spring", stiffness: 260, damping: 30 } as const;

const fadeUp = {
  hidden: { opacity: 0, y: LUXURY_Y, filter: `blur(${LUXURY_BLUR})` },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: LUXURY_EASE },
  },
};

const noMotion = {
  hidden: { opacity: 1, y: 0, filter: "blur(0px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: LUXURY_Y, filter: `blur(${LUXURY_BLUR})` },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: LUXURY_EASE },
  },
};







const isNameValid = (value: string) => value.trim().length >= 2;
const isPhoneValid = (value: string) => value.replace(/\D/g, "").length >= 10;

const Contact = () => {
  const { t, language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const progressId = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchParams] = useSearchParams();
  const packageParam = searchParams.get("package");
  const courseParam = searchParams.get("course");

  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const sectionInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const cardsInView = useInView(cardsRef, { once: true, margin: "-20px" });

  const formSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, { message: t.contact.nameError }),
        phone: z.string().min(6, { message: t.contact.phoneError }),
        message: z.string().max(8000), /* opțional (2026-11-20) */
        terms: z.boolean().refine((val) => val === true, {
          message: t.contact.termsError,
        }),
        selectedPackage: z.string().optional(),
      }),
    [t]
  );

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      message: "",
      terms: false,
      selectedPackage: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });

  // Pre-populate package from query params
  useEffect(() => {
    const p = packageParam || courseParam;
    if (p) {
      const match = PACKAGES.find((item) => item.id === p);
      if (match) {
        form.setValue("selectedPackage", match.id);
      }
    }
  }, [packageParam, courseParam, form]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsSelectOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const errors = form.formState.errors;
  const watchedValues = form.watch();

  useEffect(() => {
    const validators: Record<(typeof FORM_FIELDS)[number], (value: string) => boolean> = {
      name: isNameValid,
      phone: isPhoneValid,
    };

    const filled = FORM_FIELDS.filter((fieldName) => {
      const value = watchedValues[fieldName as keyof FormValues];
      return typeof value === "string" && validators[fieldName](value);
    }).length + (watchedValues.terms ? 1 : 0);

    setProgress((filled / (FORM_FIELDS.length + 1)) * 100);
  }, [watchedValues]);


  useEffect(() => {
    return () => {
      if (successTimer.current) clearTimeout(successTimer.current);
    };
  }, []);

  const focusField = useCallback((fieldId: string) => {
    requestAnimationFrame(() => {
      const element = document.getElementById(fieldId) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;

      element?.focus();
    });
  }, []);

  const createEnterHandler = useCallback(
    (
      currentField: keyof FormValues,
      nextFieldId?: string,
      allowSubmit = false
    ) => {
      return async (
        event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => {
        if (event.key !== "Enter" || event.shiftKey) return;

        event.preventDefault();

        const isValid = await form.trigger(currentField);
        if (!isValid) return;

        if (nextFieldId) {
          focusField(nextFieldId);
          return;
        }

        if (allowSubmit) {
          formRef.current?.requestSubmit();
        }
      };
    },
    [form, focusField]
  );






  const onSubmit = useCallback(
    async (data: FormValues) => {
      const activeLang = language === "en" || language === "ru" ? language : "ro";
      const match = data.selectedPackage
        ? PACKAGES.find((item) => item.id === data.selectedPackage)
        : null;
      const packageLabel = match ? match.label[activeLang] : "";

      const finalMessage = packageLabel
        ? `[Pachet selectat: ${packageLabel}]\n\n${data.message}`
        : data.message;

      setIsPending(true);
      // Cancel any existing success timer
      if (successTimer.current) {
        clearTimeout(successTimer.current);
        successTimer.current = null;
      }

      try {
        await sendContact(
          {
            name: data.name,
            phone: data.phone,
            message: finalMessage,
            terms: data.terms,
            package: packageLabel,
            lang: activeLang,
            website: honeypotRef.current?.value ?? "",
          },
          []
        );

        trackOnce('form_submitted', { form_name: 'contact' }); // doar după succes confirmat de /api/contact
        setIsPending(false);
        setIsSuccess(true);
        form.reset();


        setProgress(0);

        successTimer.current = setTimeout(() => {
          setIsSuccess(false);
          form.clearErrors(); // Ensure errors don't reappear after reset
        }, 6000);
      } catch {
        setIsPending(false);
        toast.error(t.contact.errorTitle ?? "Error", {
          description: t.contact.errorDesc ?? "Something went wrong.",
        });
      }
    },
    [form, t, language]
  );

  const infoItems = useMemo(
    () => [
      {
        Icon: MapPin,
        title: t.contact.cardLocationLabel,
        value: t.contact.visitAddress,
        href: `https://maps.google.com?q=${encodeURIComponent(t.contact.visitAddress.replace(/\n/g, ", "))}`,
        external: true,
      },
      {
        Icon: Clock,
        title: t.contact.cardHoursLabel,
        value: t.contact.cardHoursValue,
        href: undefined as string | undefined,
        external: false,
      },
      {
        Icon: Phone,
        title: t.contact.phoneLabel,
        value: "+373 62 167 165",
        href: "tel:+37362167165",
        external: false,
        truncate: true,
      },
      {
        Icon: Mail,
        title: t.contact.cardEmailLabel,
        value: t.contact.cardEmailValue,
        href: `mailto:${t.contact.cardEmailValue}`,
        external: false,
        truncate: true,
      },
      {
        Icon: Instagram,
        title: t.contact.cardInstagramLabel,
        value: t.contact.cardInstagramValue,
        href: "https://www.instagram.com/noma.design.srl/",
        external: true,
        truncate: true,
      },
    ],
    [t]
  );

  const schemaData = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "ContactPage",
          "@id": `${SITE_URL}/contact#webpage`,
          url: `${SITE_URL}/contact`,
          name: "Contact | NOMA Design",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          breadcrumb: breadcrumbSchema(language, t.nav.home, [
            { name: t.nav.contact, path: '/contact' },
          ]),
        },
        // era `LocalBusiness` cu `@id: #business` — o a DOUA entitate,
        // neconectată de `Organization` (`@id: #organization`) din Home,
        // pentru ACEEAȘI firmă. Unificat: același @id peste tot (vezi
        // utils/seo.tsx), ca Google/AI să știe sigur că e un singur NOMA.
        organizationSchema(language),
      ],
    }),
    [t, language]
  );

  const mv = shouldReduceMotion ? noMotion : fadeUp;

  const selectedPkgValue = form.watch("selectedPackage");
  const activeLang = language === "en" || language === "ru" ? language : "ro";
  const selectedPkgMatch = selectedPkgValue
    ? PACKAGES.find((p) => p.id === selectedPkgValue)
    : null;
  const selectedLabel = selectedPkgMatch ? selectedPkgMatch.label[activeLang] : "";

  return (
    <>
      <Helmet>
        <title>{t.seo.contactTitle}</title>
        <meta name="description" content={t.seo.contactDescription} />
        <meta name="robots" content="index, follow" />
        <html lang={language} />
        <link rel="canonical" href={canonicalUrl('/contact', language)} />
        {hreflangLinks('/contact')}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${t.nav.contact} | NOMA Design`} />
        <meta property="og:description" content={t.seo.contactDescription} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:url" content={canonicalUrl('/contact', language)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl('/contact', language)} />
        <meta name="twitter:title" content={`${t.nav.contact} | NOMA Design`} />
        <meta name="twitter:description" content={t.seo.contactDescription} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      <Toaster position="top-center" richColors />

      <main
        ref={sectionRef}
        className="contact-section-modern"
        role="main"
        aria-label={t.nav.contact}
        id="main-content"
      >
        <div className="contact-content">
          <SectionHeader
            as="h1"
            title={t.contact.pageTitle}
            className="contact-header-compact"
          />

          <div className="contact-layout">
          <div className="contact-layout__form">
          <motion.div
            className="contact-content__inner"
            variants={mv}
            initial="hidden"
            animate={sectionInView ? "show" : "hidden"}
            transition={{ duration: 0.72, delay: 0.18, ease: LUXURY_EASE }}
          >
            <div
              id={progressId}
              className="form-progress"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t.contact.progressLabel}
            >
              <motion.div
                className="form-progress__bar"
                animate={{ width: `${progress}%` }}
                transition={SPRING_UI}
              />
            </div>

            <Form {...form}>
              <form
                id="contactFormModern"
                ref={formRef}
                onSubmit={form.handleSubmit(onSubmit)}
                className="contact-form-modern"
                noValidate
                aria-describedby={progressId}
              >
                {/* Capcană pentru roboți: un om nu vede și nu completează câmpul;
                    un robot îl completează, iar serverul îl ignoră (api/contact.ts). */}
                <div className="hp-field" aria-hidden="true">
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" ref={honeypotRef} />
                </div>
                <FormField
                  control={form.control}
                  name="selectedPackage"
                  render={({ field }) => (
                    <motion.div
                      variants={mv}
                      initial="hidden"
                      animate={sectionInView ? "show" : "hidden"}
                      transition={{ duration: 0.48, delay: 0.15, ease: LUXURY_EASE }}
                    >
                      <div ref={containerRef} className="luxury-select-container">
                        <input type="hidden" name="selected_package" value={selectedLabel} />
                        {field.value ? (
                          <div className="selected-package-badge">
                            <div className="selected-package-badge__content">
                              <div className="selected-package-badge__icon">
                                <Tag size={13} strokeWidth={2} />
                              </div>
                              <span className="selected-package-badge__text">
                                {activeLang === "ro" && <>Pachet selectat: <strong>{selectedLabel}</strong></>}
                                {activeLang === "en" && <>Selected package: <strong>{selectedLabel}</strong></>}
                                {activeLang === "ru" && <>Выбранный пакет: <strong>{selectedLabel}</strong></>}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="selected-package-badge__remove"
                              onClick={() => {
                                field.onChange("");
                              }}
                              aria-label="Remove selection"
                            >
                              <IconClose size={12} strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div
                              className={cn(
                                "luxury-select-trigger",
                                isSelectOpen && "luxury-select-trigger--open"
                              )}
                              onClick={() => setIsSelectOpen(!isSelectOpen)}
                            >
                              <div className="luxury-select-trigger__content">
                                <div className="luxury-select-trigger__icon">
                                  <Tag size={14} strokeWidth={1.5} />
                                </div>
                                <span>
                                  {activeLang === "ro" && "Alege un pachet (opțional)"}
                                  {activeLang === "en" && "Choose a package (optional)"}
                                  {activeLang === "ru" && "Выберите пакет (опционально)"}
                                </span>
                              </div>
                              <div className="luxury-select-trigger__chevron">
                                <IconChevronDown size={14} strokeWidth={2} />
                              </div>
                            </div>

                            <AnimatePresence>
                              {isSelectOpen && (
                                <motion.div
                                  initial={{ opacity: 0, scaleY: 0.95 }}
                                  animate={{ opacity: 1, scaleY: 1 }}
                                  exit={{ opacity: 0, scaleY: 0.95 }}
                                  transition={{ duration: 0.25, ease: LUXURY_EASE }}
                                  className="luxury-select-dropdown"
                                >
                                  {/* Services Group */}
                                  <div className="luxury-select-group">
                                    <div className="luxury-select-group-title">
                                      {activeLang === "ro" && "Servicii Design Interior"}
                                      {activeLang === "en" && "Interior Design Services"}
                                      {activeLang === "ru" && "Дизайн Интерьера"}
                                    </div>
                                    {PACKAGES.filter((p) => p.category === "services").map((pkg) => (
                                      <div
                                        key={pkg.id}
                                        className={cn(
                                          "luxury-select-option",
                                          field.value === pkg.id && "luxury-select-option--selected"
                                        )}
                                        onClick={() => {
                                          field.onChange(pkg.id);
                                          setIsSelectOpen(false);
                                        }}
                                      >
                                        <span>{pkg.label[activeLang]}</span>
                                        {field.value === pkg.id && (
                                          <div className="luxury-select-option__check">
                                            <IconCheck size={13} strokeWidth={3} />
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>

                                </motion.div>
                              )}
                            </AnimatePresence>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                />

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <motion.div
                      variants={mv}
                      initial="hidden"
                      animate={sectionInView ? "show" : "hidden"}
                      transition={{ duration: 0.48, delay: 0.22, ease: LUXURY_EASE }}
                    >
                      <FormItem className="form-field-modern" aria-label="client name">
                        <span className="visually-hidden">{t.contact.nameLabel}</span>
                        <FormControl>
                          <Input
                            id="contactname"
                            placeholder={t.contact.namePlaceholder}
                            className={cn("form-input-modern", !isSuccess && errors.name && "error")}
                            autoComplete="name"
                            aria-required="true"
                            aria-invalid={!!errors.name}
                            {...field}
                            onKeyDown={createEnterHandler("name", "clientphone")}
                          />
                        </FormControl>

                        <AnimatePresence mode="wait">
                          {!isSuccess && errors.name && (
                            <motion.div
                              key="err-name"
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2 }}
                            >
                              <FormMessage className="form-error-message" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </FormItem>
                    </motion.div>
                  )}
                />


                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <motion.div
                      variants={mv}
                      initial="hidden"
                      animate={sectionInView ? "show" : "hidden"}
                      transition={{ duration: 0.48, delay: 0.34, ease: LUXURY_EASE }}
                    >
                      <FormItem className="form-field-modern" aria-label="client phone">
                        <label htmlFor="clientphone" className="visually-hidden">
                          {t.contact.phoneLabel}
                        </label>

                        <FormControl>
                          <PhoneField
                            id="clientphone"
                            value={field.value}
                            onChange={field.onChange}
                            hasError={!isSuccess && !!errors.phone}
                            placeholder={t.contact.phonePlaceholder}
                            onKeyDown={createEnterHandler("phone", "projectvision")}
                          />
                        </FormControl>

                        <AnimatePresence mode="wait">
                          {!isSuccess && errors.phone && (
                            <motion.div
                              key="err-phone"
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2 }}
                            >
                              <FormMessage className="form-error-message" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </FormItem>
                    </motion.div>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <motion.div
                      variants={mv}
                      initial="hidden"
                      animate={sectionInView ? "show" : "hidden"}
                      transition={{ duration: 0.48, delay: 0.4, ease: LUXURY_EASE }}
                    >
                      <FormItem
                        className="form-field-modern form-field-modern--textarea"
                        aria-label="project vision"
                      >
                        <label htmlFor="projectvision" className="visually-hidden">
                          {t.contact.messageLabel}
                        </label>

                        <FormControl>
                          <Textarea
                            id="projectvision"
                            placeholder={t.contact.messagePlaceholder}
                            className={cn(
                              "form-textarea-modern",
                              !isSuccess && errors.message && "error"
                            )}
                            rows={4}
                            spellCheck
                            maxLength={8000}
                            aria-required="true"
                            aria-invalid={!!errors.message}
                            {...field}
                            onKeyDown={createEnterHandler("message", "contact-terms-check")}
                          />
                        </FormControl>

                        <AnimatePresence mode="wait">
                          {!isSuccess && errors.message && (
                            <motion.div
                              key="err-message"
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2 }}
                            >
                              <FormMessage className="form-error-message" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </FormItem>
                    </motion.div>
                  )}
                />

                <motion.div
                  variants={mv}
                  initial="hidden"
                  animate={sectionInView ? "show" : "hidden"}
                  transition={{ duration: 0.5, delay: 0.46, ease: LUXURY_EASE }}
                >
                  {/* 2026-11-20, cerut: atașarea de imagini scoasă; în locul ei, nota încadrată */}
                  <p className="form-callback-note">{t.contact.callbackNote}</p>
                </motion.div>

                <motion.div 
                  className="form-terms-container"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <FormField
                    control={form.control}
                    name="terms"
                    render={({ field }) => (
                      <FormItem className="form-field-modern form-field-modern--terms">
                        <div className="form-terms-wrapper">
                          <label className="form-terms-label">
                            <input
                              id="contact-terms-check"
                              type="checkbox"
                              className="form-terms-checkbox"
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e);
                                form.trigger("terms");
                              }}
                            />
                            <span className="form-terms-text">
                              {t.contact.privacyConsentBefore}
                              <Link
                                to={withLang('/privacy', language)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="form-terms-link"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {t.contact.privacyConsentLink}
                              </Link>
                              {t.contact.privacyConsentAfter}
                            </span>
                          </label>
                        </div>
                        <FormMessage className="form-error-message form-error-message--terms" />
                      </FormItem>
                    )}
                  />
                </motion.div>
              </form>
            </Form>

            <div className="form-actions-row">
                <Button
                  type="submit"
                  form="contactFormModern"
                  disabled={isPending}
                  className={cn("btn-submit-modern", isSuccess && "success")}
                  aria-live="polite"
                >
                  <AnimatePresence mode="wait">
                    {isPending ? (
                      <motion.span
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        aria-label={t.contact.sending}
                      >
                        <Loader2 className="btn-loader-svg btn-icon-svg" size={16} aria-hidden="true" />
                      </motion.span>
                    ) : isSuccess ? (
                      <motion.span
                        key="sent"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <span>{t.contact.sent}</span>
                        <IconCheck size={14} strokeWidth={2.8} className="btn-icon-svg" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <span className="btn-text--desktop">
                          {t.contact.submitDesktop}
                        </span>
                        <span className="btn-text--mobile">
                          {t.contact.submitMobile}
                        </span>
                        <Send size={14} strokeWidth={2.4} className="btn-icon-svg" aria-hidden="true" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
            </div>
          </motion.div>
          </div>

          <motion.div
            ref={cardsRef}
            className="contact-side"
            variants={staggerContainer}
            initial="hidden"
            animate={cardsInView ? "show" : "hidden"}
          >
            {/* "N"-ul din logo (Cormorant Garamond, ca în wordmark/favicon),
                trasat ca o linie continuă.

                De ce filtru și nu `stroke`: glifa fontului e construită din
                contururi SUPRAPUSE (stâlpi, diagonală, serife — forme
                separate). Un `stroke` le trasează pe toate, inclusiv
                marginile din interior → litera arată „din bucăți", cu linii
                una peste alta la intersecții.

                Filtrul lucrează pe silueta deja umplută (SourceAlpha), unde
                suprapunerile sunt topite: dilatăm silueta cu ~1px și scădem
                silueta originală. Rezultatul e MATEMATIC doar conturul
                exterior — nicio linie interioară, deci la fiecare
                intersecție traseul se taie exact acolo. */}
            <svg
              className="contact-side__mark"
              viewBox="0 0 620 620"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <filter
                  id="noma-mark-outline"
                  filterUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  colorInterpolationFilters="sRGB"
                >
                  <feMorphology
                    in="SourceAlpha"
                    operator="dilate"
                    radius="1"
                    result="grown"
                  />
                  <feComposite
                    in="grown"
                    in2="SourceAlpha"
                    operator="out"
                    result="ring"
                  />
                  <feFlood floodColor="currentColor" result="ink" />
                  <feComposite in="ink" in2="ring" operator="in" />
                </filter>
              </defs>

              {/* 2026-11-11, cerut: „n”-ul NOU din logo, nu „N”-ul cu serife. Rapoartele din NomaLogo.tsx (aceeași înălțime, același gol de 3 între
                 picioare, capete drepte), picioarele puțin mai subțiri: 7.5 în loc de 9 (cerut 2026-11-11).

                 Filtrul stă pe <g> fără transformare, ca raza de contur (1) să rămână 1px pe ecran; litera e scalată pe <path>.
                 Zona filtrului = tot pătratul (userSpaceOnUse): implicit e cutia liniei de mijloc, fără grosime, și tăia conturul exterior. */}

              <g filter="url(#noma-mark-outline)">

                <path

                  d="M34.25 93V79A5.25 5.25 0 0 1 44.75 79V93"

                  transform="translate(310 310) scale(17.2) translate(-39.5 -81.5)"

                  fill="none"

                  stroke="#000"

                  strokeWidth="7.5"

                />

              </g>
            </svg>

            <div className="contact-side__list">
              {infoItems.map((item, index) => {
                /* Cardul fără link (ex. „Program") e <div>: un <a> fără href nu e
                   crawlabil (Lighthouse „Linkurile nu pot fi accesate cu crawlere"). */
                const Card: React.ElementType = item.href ? motion.a : motion.div;
                const linkProps = item.href
                  ? {
                      href: item.href,
                      target: item.external ? "_blank" : undefined,
                      rel: item.external ? "noopener noreferrer" : undefined,
                    }
                  : {};
                return (
                <Card
                  key={index}
                  {...linkProps}
                  className={cn(
                    "contact-info-card",
                    !item.href && "contact-info-card--static"
                  )}
                  variants={cardVariant}
                  whileHover={shouldReduceMotion ? {} : { y: -3 }}
                >
                  <span className="contact-info-card__text">
                    <span className="contact-info-card__title">{item.title}</span>
                    <span className={cn("contact-info-card__value", item.truncate && "contact-info-card__value--truncate")}>{item.value}</span>
                  </span>
                  <span className="contact-info-card__icon" aria-hidden="true">
                    <item.Icon size={22} strokeWidth={1.5} />
                  </span>
                </Card>
                );
              })}
            </div>
          </motion.div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Contact;