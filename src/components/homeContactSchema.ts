import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { isPhoneValid } from "../lib/phoneRule";

/* Schema de validare a formularului de pe homepage, într-un modul SEPARAT
   (2026-10-12): zod (~250KB sursă) intra în pachetul încărcat la deschiderea
   homepage-ului, deși formularul validează doar la trimitere
   (`mode: "onSubmit"`). HomeContactForm îl importă dinamic, la prima
   validare (și îl preîncarcă în timp liber, după `load`). Regulile și
   mesajele sunt exact cele de dinainte. */
type ContactMessages = {
  nameError: string;
  phoneError: string;
  termsError: string;
};

export const makeHomeContactResolver = (m: ContactMessages) =>
  zodResolver(
    z.object({
      name: z.string().min(2, { message: m.nameError }),
      phone: z.string().refine(isPhoneValid, { message: m.phoneError }), /* aceeași regulă ca bara de progres (lib/phoneRule.ts) */
      message: z.string().max(8000), /* opțional (2026-11-20, cerut: „lasă un comentariu (opțional)”) */
      terms: z.boolean().refine((val) => val === true, {
        message: m.termsError,
      }),
      selectedPackage: z.string().optional(),
    })
  );
