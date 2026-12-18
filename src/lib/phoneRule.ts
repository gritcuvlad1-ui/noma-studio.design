/* Regula „număr de telefon complet”, într-UN singur loc (2026-12-18).
   Înainte erau trei reguli diferite: bara de progres cerea 10 cifre, validarea formularului 6 caractere, serverul 8 cifre.
   Urmarea, găsită de Vlad: cu un număr prea scurt bara rămânea la două treimi, dar la „Trimite” nu apărea niciun mesaj sub câmp.
   Valoarea vine din PhoneField cu prefixul țării lipit (ex. „37362167165”), deci 10 cifre = prefix + numărul întreg. */
export const isPhoneValid = (value: string): boolean => value.replace(/\D/g, '').length >= 10;
