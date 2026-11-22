import { Project } from '../data/projects';

/**
 * Poza „de cover" a fiecărui proiect — aceeași imagine folosită pe cardul din
 * pagina Portofoliu și în sliderul din homepage, ca să fie consistente.
 *
 * Cheile sunt INDEXUL proiectului în lista `projects` (0-based).
 */

// Index card → poziție în project.allImages
const COVER_BY_INDEX: Record<number, number> = {
  1: 3,  // Proiect 2 → poza 4 din allImages
  2: 22, // Proiect 3 → poza 23
  3: 21, // Proiect 4 → IMG_6026 (după ștergerea unei poze)
  5: 26, // Proiect 6 → poza 27
  6: 15, // Proiect 7 → poza 16
};

// Carduri care folosesc prima poză din project.images
const FIRST_IMAGE_ONLY = new Set<number>([0, 4]);

export function getProjectCoverImage(project: Project, index: number): string {
  // Proiectele din admin au coperta setată explicit → are prioritate.
  if (project.coverImage) {
    return project.coverImage;
  }
  if (FIRST_IMAGE_ONLY.has(index)) {
    return project.images[0];
  }
  const coverIdx = COVER_BY_INDEX[index];
  if (coverIdx !== undefined && project.allImages && project.allImages[coverIdx]) {
    return project.allImages[coverIdx];
  }
  return project.images[0];
}

/* Adresa paginii unui proiect: /portofoliu/<slug> (cuvinte, nu număr — regula
   de structură a site-ului, 2026-10-28). Proiectele adăugate din admin n-au
   `slug` → îl facem din nume (fără diacritice, cu cratimă). */
export function projectSlug(project: Pick<Project, 'slug' | 'name' | 'id'>): string {
  if (project.slug) return project.slug;
  const s = project.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return s || String(project.id);
}
export const projectPath = (project: Pick<Project, 'slug' | 'name' | 'id'>) => `/portofoliu/${projectSlug(project)}`;

/* Poza din sliderul de pe tot ecranul (homepage), când diferă de coperta cardului din Portofoliu (2026-11-10, cerut de Vlad):
   Penthouse Noir arată pe slider dormitorul cu dressingul de sticlă. Pe telefon rămâne randarea verticală (HERO_MOBILE). */
const HERO_COVER_BY_SLUG: Record<string, string> = {
  'penthouse-noir': '/portofoliu-studio2/IMG_2636.webp',
  /* 2026-11-10: sliderul are doar Hyth, Satul German și Nuc (Home.tsx, HERO_SLUGS), deci indexul din slider nu mai e cel
     din listă; copertele lor stau aici explicit. Hyth: living-ul cu lustra și tabloul, aleasă de Vlad (și pe telefon,
     tăietură mutată spre tablou: generate-hero-mobile.mjs, FOCUS_X). */
  hyth: '/portofoliu-studio8/rerf.webp',
  'satul-german': '/portofoliu-studio13/sg-29.webp',
  'resedinta-nuc': '/portofoliu-studio9/img_4355.webp', /* 2026-11-19: fără televizor, ca și coperta cardului */
  /* 2026-11-19: Orizont (și ASV1 din 11-21) în slider, cu poza fixată (altfel indexul din slider alegea alta) */
  'apartament-travertin': '/portofoliu-studio12/img_8786.webp', /* 2026-11-21: ASV1 în locul lui SGS3, aceeași poză ca bannerul proiectului */
  'casa-orizont': '/portofoliu-studio4/IMG_6026.webp',
};
export function getHeroCoverImage(project: Project, index: number): string {
  return HERO_COVER_BY_SLUG[projectSlug(project)] ?? getProjectCoverImage(project, index);
}
