export type Language = 'ro' | 'ru' | 'en';

export interface Translations {
  nav: {
    home: string;
    about: string;
    services: string;
    servicesRenovation: string;
    /* etichetele din bara de sus (2026-11-11): Acasă, Despre noi, Proiecte, Renovări, Prețuri, Contact */
    navProjects: string;
    navResidential: string;
    navCommercial: string;
    navRenovations: string;
    navPrices: string;
    navDictionary: string;
    portfolio: string;
    blog: string;
    contact: string;
    mainNavAria: string;
    openMenuAria: string;
    closeMenuAria: string;
    mobileMenuAria: string;
    mainMenuAria: string;
  };
  hero: {
    viewProject: string;
    headline1: string;
    headline2: string;
    sliderAria: string;
    prevAria: string;
    nextAria: string;
    dotsNavAria: string;
    /** {current}/{total} — inlocuite la randare */
    slideOfAria: string;
  };
  home: {
    servicesAria: string;
    servicesPhoto1Alt: string;
    servicesPhoto2Alt: string;
    servicesHeadline1: string;
    servicesHeadline2: string;
    servicesText1: string;
    servicesText2: string;
    servicesPackagesLead: string;
    servicesPkg1Name: string;
    servicesPkg1Desc: string;
    servicesPkg2Name: string;
    servicesPkg2Desc: string;
    servicesPkg3Name: string;
    servicesPkg3Desc: string;
    servicesText3: string;
    servicesText4: string;
    nomaAria: string;
    nomaTitle1: string;
    nomaTitle2: string;
    nomaWhere: string;
    nomaText1: string;
    nomaText2: string;
    nomaText3: string;
    nomaText4: string;
    nomaAltFounders: string;
    nomaAltOffice: string;
    floatingCta: string;
    /** cuvintele marcate `*asa*` devin <em> la randare — vezi renderEmphasized în SplineDesignSection.tsx */
    whatWeOffer: string;
    servicesSubtitle: string;
    interiorDesign: string;
    interiorDesignDesc: string;
    exteriorDesign: string;
    exteriorDesignDesc: string;
    viewAllServices: string;
    aboutTitle: string;
    aboutText: string;
    aboutLink: string;
  };
  services: {
    pageTitle: string;
    pageSubtitle: string;
    pricingSrHeading: string;
    /** {package} inlocuit la randare */
    packageIncludesAria: string;
    requestOffer: string;
    /** {package}/{price} inlocuite la randare */
    requestOfferAria: string;
    packageDetails: string;
    packageDetailsAria: string;
    ogImageAlt: string;
    twitterImageAlt: string;
    manifestoAria: string;
    canvasText: string;
    caseDetailAlt: string;
    itemListName: string;
    itemListDescription: string;
  };
  about: {
    pageTitle: string;
    pageSubtitle: string;
    sectionTitle: string;
    text1: string;
    text2: string;
    text3: string;
    valuesTitle: string;
    excellence: string;
    excellenceDesc: string;
    punctuality: string;
    punctualityDesc: string;
    innovation: string;
    innovationDesc: string;
    personalization: string;
    personalizationDesc: string;
    statsProjects: string;
    statsExperience: string;
    statsClients: string;
    statsAwards: string;
  };
  contact: {
    pageTitle: string;
    /** varianta scurtă, cu * pentru em, folosită doar în secțiunea de contact de pe homepage */
    homeSectionHeading: string;
    eyebrow: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    callbackNote: string;
    progressLabel: string;
    submitDesktop: string;
    submitMobile: string;
    successMessage: string;
    visitUs: string;
    visitLabel: string;
    visitAddress: string;
    callUs: string;
    callLabel: string;
    callInfo: string;
    writeUs: string;
    writeLabel: string;
    writeInfo: string;
    cardLocationLabel: string;
    cardHoursLabel: string;
    cardHoursValue: string;
    cardEmailLabel: string;
    cardEmailValue: string;
    cardInstagramLabel: string;
    cardInstagramValue: string;
    nameError: string;
    emailError: string;
    phoneError: string;
    successTitle: string;
    successDesc: string;
    errorTitle: string;
    errorDesc: string;
    submitting: string;
    sending: string;
    sent: string;
    removeFile: string;
    privacyConsent: string;
    privacyConsentBefore: string;
    privacyConsentLink: string;
    privacyConsentAfter: string;
    privacyLink: string;
    termsError: string;
  };
  blog: {
    pageTitle: string;
    post1Title: string;
    post1Date: string;
    post1Excerpt: string;
    post2Title: string;
    post2Date: string;
    post2Excerpt: string;
    post3Title: string;
    post3Date: string;
    post3Excerpt: string;
  };
  portfolio: {
    pageTitle: string;
    pageSubtitle: string;
    pageTitleResidential: string;
    pageTitleCommercial: string;
    introLeadResidential: string;
    introTextResidential: string;
    introLeadCommercial: string;
    introTextCommercial: string;
    introTextResidentialShort: string;
    introTextCommercialShort: string;
    sectionResidential: string;
    sectionCommercial: string;
    otherResidential: string;
    otherCommercial: string;
    backToPortfolio: string;
    backToHome: string;
    backGeneric: string;
    galleryTitle: string;
    gallerySubtitle: string;
    roomAll: string;
    roomLiving: string;
    roomBucatarie: string;
    roomDormitor: string;
    roomBaie: string;
    /** {name}/{n} inlocuite la randare */
    detailAlt: string;
    lightboxDetailAlt: string;
    closeLightboxAria: string;
    prevImageAria: string;
    nextImageAria: string;
  };
  footer: {
    contactTitle: string;
    contactDesc: string;
    company: string;
    home: string;
    about: string;
    services: string;
    projects: string;
    contact: string;
    privacy: string;
    cookiePolicy: string;
    terms: string;
    resources: string;
    legal: string;
    faq: string;
    sitemapXml: string;
    cookieSettings: string;
  };
  cookies: {
    aria: string;
    text: string;
    more: string;
    accept: string;
    decline: string;
  };
  overlay: {
    location: string;
    ctaText: string;
    ctaButton: string;
  };
  messenger: {
    toggleLabel: string;
    callLabel: string;
    viberLabel: string;
    whatsappLabel: string;
    telegramLabel: string;
    phoneLabel: string;
    phonePill: string;
    widgetAria: string;
    contactAria: string;
  };
  /* Titlu/descriere pt. Helmet, per pagină indexabilă — NU traduceri literale
     ale variantei RO, ci text scris pt. cum caută oamenii în limba respectivă.
     /curs lipsește intenționat (are noindex, e link doar pt. Instagram bio —
     nu are nevoie de variante de limbă pt. căutare). */
  renovare: {
    pageTitle: string;
    intro: string;
    beforeAfterTitle: string;
    beforeAfterLabel: string;
    clipsTitle: string;
    viewClip: string;
    clipLabel: string;
    clipAlt: string;
    service: {
      blocks: { title: string; lead: string; items: { label: string; text: string }[] }[];
      outro: string;
    };
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    homeOgTitle: string;
    homeOgDescription: string;
    portfolioTitle: string;
    portfolioDescription: string;
    portfolioOgTitle: string;
    portfolioOgDescription: string;
    portfolioCommercialTitle: string;
    portfolioCommercialDescription: string;
    portfolioCommercialOgTitle: string;
    portfolioCommercialOgDescription: string;
    renovareTitle: string;
    renovareDescription: string;
    renovareOgTitle: string;
    renovareOgDescription: string;
    serviciiTitle: string;
    serviciiDescription: string;
    serviciiOgTitle: string;
    serviciiOgDescription: string;
    blogTitle: string;
    blogDescription: string;
    contactTitle: string;
    contactDescription: string;
    projectDescription: string;
  };
}
