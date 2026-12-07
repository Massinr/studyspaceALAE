export const STORAGE_KEY = 'study-space-v3'

const pdf = (id, title, url) => ({ id, title, url })
const video = (id, title, url) => ({ id, title, url })
const chapter = (id, name, pdfs = [], videos = []) => ({ id, name, complete: false, resourcesDone: {}, videos, pdfs })
const genericChapters = () => Array.from({ length: 10 }, (_, i) => chapter(i + 1, `Chapter ${i + 1}`))

export function makeModules() {
  return [
    {
      id: 'M1', name: 'Mathématiques', chapters: [
        chapter(1, 'Espaces vectoriels et systèmes linéaires', [pdf('algebre-2026-27', 'Cours d’algèbre · 2026–2027', './materials/mathematiques/algebre-2026-27.pdf')]),
        chapter(2, 'Analyse mathématique', [pdf('analyse-2026', 'Cours d’analyse mathématique · 2026', './materials/mathematiques/analyse-mathematique-2026.pdf')]),
        ...Array.from({ length: 8 }, (_, i) => chapter(i + 3, `Chapter ${i + 3}`)),
      ],
    },
    { id: 'M2', name: 'Comptabilité générale', chapters: genericChapters('M2') },
    {
      id: 'M3', name: 'Microéconomie', chapters: [
        chapter(1, 'Le marché', [pdf('micro-marche', 'Chapitre 1 · Le marché', './materials/microeconomie/chapitre-1-le-marche.pdf')], [
          video('micro-c1-v1', 'Vidéo 1 · Le marché', 'https://drive.google.com/file/d/1fcB3BQy7q7y1coD1YputluaL2XHU3JF1/view'),
          video('micro-c1-v2', 'Vidéo 2 · Le marché', 'https://drive.google.com/file/d/1bb7ZyWqt7Qgp_unSbKeljoAiZoNCHqj9/view'),
          video('micro-c1-v3', 'Vidéo 3 · Le marché', 'https://drive.google.com/file/d/1wLqjKAhyR0khN801PFo62EjDiKnw4Ak9/view'),
          video('micro-c1-v4', 'Vidéo 4 · Le marché', 'https://drive.google.com/file/d/1T7-YG4stPku7ixaLzcmZKGWu2xFo1RTr/view'),
        ]),
        chapter(2, 'La contrainte budgétaire', [pdf('micro-budget', 'Chapitre 2 · La contrainte budgétaire', './materials/microeconomie/chapitre-2-contrainte-budgetaire.pdf')], [
          video('micro-c2-v1', 'Vidéo 1 · La contrainte budgétaire', 'https://drive.google.com/file/d/1FrKwRfux5MGipYoLSs8sJyModEwRgdHU/view'),
          video('micro-c2-v2', 'Vidéo 2 · La contrainte budgétaire', 'https://drive.google.com/file/d/1VR6Wkz3dwDIkbGg2K_wD2jyFBCI0MJfo/view'),
          video('micro-c2-v3', 'Vidéo 3 · La contrainte budgétaire', 'https://drive.google.com/file/d/1gsvcbKvD5CeeASdSFMw6BBhXIVBarYIF/view'),
        ]),
        chapter(3, 'Les préférences du consommateur', [pdf('micro-preferences', 'Chapitre 3 · Les préférences du consommateur', './materials/microeconomie/chapitre-3-preferences-consommateur.pdf')], [
          video('micro-c3-v1', 'Vidéo 1 · Les préférences du consommateur', 'https://drive.google.com/file/d/1vSXpYphmvBWwct3kygvb-W6ujTpkc4QI/view'),
          video('micro-c3-v2', 'Vidéo 2 · Les préférences du consommateur', 'https://drive.google.com/file/d/1KN-GQPF23fu7wHbBqci8y5QlkkiXiLFt/view'),
          video('micro-c3-v3', 'Vidéo 3 · Les préférences du consommateur', 'https://drive.google.com/file/d/1aONM_qkrkzTnQBbJSbfDpU2rKPuRHTfy/view'),
          video('micro-c3-v4', 'Vidéo 4 · Les préférences du consommateur', 'https://drive.google.com/file/d/1sFn06ORK9CnFqPS2Hr8H_XMpHG7z_F4w/view'),
          video('micro-c3-v5', 'Vidéo 5 · Les préférences du consommateur', 'https://drive.google.com/file/d/1sFn06ORK9CnFqPS2Hr8H_XMpHG7z_F4w/view'),
        ]),
        chapter(4, 'La fonction d’utilité', [pdf('micro-utilite', 'Chapitre 4 · La fonction d’utilité', './materials/microeconomie/chapitre-4-fonction-utilite.pdf')], [
          video('micro-c4-v1', 'Vidéo 1 · La fonction d’utilité', 'https://drive.google.com/file/d/1n4BrqbjmNVmdB9VJ4EYNQ1Rp-Ek19kZH/view'),
          video('micro-c4-v2', 'Vidéo 2 · La fonction d’utilité', 'https://drive.google.com/file/d/1Q84jpNiH0T3ExGHyf9ykKSRaFLlyuYck/view'),
          video('micro-c4-v3', 'Vidéo 3 · La fonction d’utilité', 'https://drive.google.com/file/d/1U7cQFaOPZqe-VzyBHCmfkti7qRaRnT8Y/view'),
        ]),
        chapter(5, 'Le choix optimal de consommation', [pdf('micro-choix-optimal', 'Chapitre 5 · Choix optimal de consommation', './materials/microeconomie/chapitre-5-choix-optimal.pdf')], [
          video('micro-c5-v1', 'Vidéo 1 · Choix optimal de consommation', 'https://drive.google.com/file/d/1hmywkY3L1EEdiABUWJR62J2IzVv2SkTM/view'),
          video('micro-c5-v2', 'Vidéo 2 · Choix optimal de consommation', 'https://drive.google.com/file/d/1S4EsU_2VqmCuujskOw8z4oiWvFkW2MPN/view'),
        ]),
        ...Array.from({ length: 5 }, (_, i) => chapter(i + 6, `Chapter ${i + 6}`)),
      ],
    },
    {
      id: 'M4', name: 'Macroéconomie', chapters: [
        chapter(1, 'Cours de macroéconomie', [pdf('macro-cours', 'Cours de macroéconomie', './materials/macroeconomie/cours-macroeconomie.pdf')]),
        ...Array.from({ length: 9 }, (_, i) => chapter(i + 2, `Chapter ${i + 2}`)),
      ],
    },
    {
      id: 'M5', name: 'Droit', chapters: [
        chapter(1, 'Introduction au droit · QCM', [pdf('droit-qcm-intro', 'QCM · Introduction au droit', './materials/droit/qcm-introduction-au-droit.pdf')]),
        ...Array.from({ length: 9 }, (_, i) => chapter(i + 2, `Chapter ${i + 2}`)),
      ],
    },
    {
      id: 'M6', name: 'MTU', chapters: [
        chapter(1, 'Synthèse du cours de MTU', [pdf('mtu-resume', 'Résumé du cours · MTU', './materials/mtu/resume-mtu.pdf')]),
        ...Array.from({ length: 9 }, (_, i) => chapter(i + 2, `Chapter ${i + 2}`)),
      ],
    },
    {
      id: 'M7', name: 'Gestion', chapters: [
        chapter(1, 'Introduction aux sciences de gestion', [pdf('gestion-intro', 'Introduction aux sciences de gestion', './materials/gestion/introduction-sciences-gestion.pdf')]),
        ...Array.from({ length: 9 }, (_, i) => chapter(i + 2, `Chapter ${i + 2}`)),
      ],
    },
  ]
}

export function readModules() {
  const defaults = makeModules()
  try {
    const savedText = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('study-space-v2') || localStorage.getItem('study-space-v1')
    const saved = JSON.parse(savedText)
    if (!Array.isArray(saved)) return defaults
    return defaults.map((module) => {
      const previous = saved.find((item) => item.id === module.id)
      return {
        ...module,
        name: previous?.name && previous.name !== `Module ${module.id.slice(1)}` ? previous.name : module.name,
        chapters: module.chapters.map((item) => {
          const oldChapter = previous?.chapters?.find((savedChapter) => savedChapter.id === item.id)
          return {
            ...item,
            name: oldChapter?.name && oldChapter.name !== `Chapter ${item.id}` ? oldChapter.name : item.name,
            complete: Boolean(oldChapter?.complete),
            resourcesDone: oldChapter?.resourcesDone && typeof oldChapter.resourcesDone === 'object' ? oldChapter.resourcesDone : {},
          }
        }),
      }
    })
  } catch {
    return defaults
  }
}
