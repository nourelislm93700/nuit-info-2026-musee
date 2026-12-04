#!/usr/bin/env python3
"""GreenSkill — analyse statique légère des structures de code qui surconsomment.

Usage : python3 analyser.py [chemins...] [--json]
Heuristiques par motifs (JS, CSS, Java). Chaque alerte est à relire dans son contexte.
"""
import json
import re
import sys
from pathlib import Path

BOUCLE = re.compile(r"\b(for|while)\s*\(|\.(forEach|map|reduce|filter|flatMap|some|every)\s*\(")
FONCTION = re.compile(r"=>\s*\{?|function\b|\)\s*\{$")

REGLES_JS = [
    ("JS01", "moyenne", re.compile(r"new\s+(Intl\.\w+|RegExp)\s*\("), "dans_fonction",
     "Objet coûteux recréé à chaque appel : le créer une fois (cache par langue / constante)."),
    ("JS02", "haute", re.compile(r"\bfetch\s*\("), "dans_boucle",
     "Appel réseau dans une boucle : regrouper, paralléliser de façon bornée ou mettre en cache."),
    ("JS03", "moyenne", re.compile(r"\bsetInterval\s*\("), "sans_hidden",
     "Minuterie permanente : tester document.hidden et l'arrêter quand la vue est fermée."),
    ("JS04", "moyenne", re.compile(r"\brequestAnimationFrame\s*\("), "sans_frein",
     "Boucle d'animation : limiter les images/s et l'arrêter hors écran / onglet caché."),
    ("JS05", "basse", re.compile(r"document\.querySelector(All)?\s*\("), "dans_boucle",
     "Requête DOM dans une boucle : lire la référence une fois avant la boucle."),
    ("JS06", "moyenne", re.compile(r"JSON\.parse\s*\(\s*localStorage\.getItem"), "dans_boucle",
     "Lecture localStorage répétée : lire une fois et garder en mémoire."),
    ("JS07", "moyenne", re.compile(r"(innerHTML\s*\+=|\b\w+\s*\+=\s*[`'\"])"), "dans_boucle",
     "Construction de chaîne/HTML en boucle : tableau + join, ou replaceChildren en une fois."),
    ("JS08", "basse", re.compile(r"addEventListener\(\s*[\"'](scroll|touchmove|wheel)[\"']"), "sans_passive",
     "Écouteur de défilement : ajouter { passive: true }."),
]
REGLES_JAVA = [
    ("JA01", "haute", re.compile(r"\bString\s+\w+\s*=.*;|\b\w+\s*\+=\s*\""), "dans_boucle",
     "Concaténation de String dans une boucle : utiliser StringBuilder."),
    ("JA02", "haute", re.compile(r"(getInputStream|Files\.read|readValue)\s*\("), "par_requete",
     "Fichier relu à chaque requête : charger au démarrage et garder en cache."),
    ("JA03", "basse", re.compile(r"\.stream\(\)\.filter\(.*\.equals\(.*\)\)\.findFirst"), "toujours",
     "Recherche linéaire par identifiant : index Map construit une fois."),
    ("JA04", "moyenne", re.compile(r"(Pattern\.compile|\.matches\(\"|\.split\(\")"), "pas_static",
     "Regex compilée par appel : private static final Pattern."),
]
REGLES_CSS = [
    ("CS02", "moyenne", re.compile(r"transition:\s*[^;]*\b(left|top|width|height)\b"), "toujours",
     "Transition d'une propriété de mise en page : préférer transform."),
]


def lignes_en_boucle(lignes):
    """Marque les lignes situées dans le corps d'une boucle (suivi approximatif des accolades)."""
    profondeur, piles, marque = 0, [], []
    for l in lignes:
        code = re.sub(r"(['\"`]).*?\1", "", l.split("//")[0])
        debut_boucle = bool(BOUCLE.search(code))
        marque.append(bool(piles))  # vrai seulement DANS le corps d'une boucle ouverte plus haut
        for ch in code:
            if ch == "{":
                profondeur += 1
                if debut_boucle:
                    piles.append(profondeur)
                    debut_boucle = False
            elif ch == "}":
                if piles and piles[-1] == profondeur:
                    piles.pop()
                profondeur -= 1
    return marque


def analyser_fichier(chemin):
    texte = chemin.read_text(encoding="utf-8", errors="replace")
    lignes = texte.split("\n")
    ext = chemin.suffix
    alertes = []
    if ext == ".js":
        regles, en_boucle = REGLES_JS, lignes_en_boucle(lignes)
        for i, l in enumerate(lignes):
            for code, grav, motif, cond, conseil in regles:
                if not motif.search(l) or l.strip().startswith("//"):
                    continue
                ok = {
                    "dans_boucle": en_boucle[i],
                    "dans_fonction": l.startswith("    ") and "const " not in l.split("new")[0][-20:] or en_boucle[i],
                    "sans_hidden": "document.hidden" not in "\n".join(lignes[max(0, i - 3): i + 4]),
                    "sans_frein": not re.search(r"(dernier|last|throttle|hidden|cancelAnimationFrame|< ?\d+)", "\n".join(lignes[max(0, i - 25): i + 25])),
                    "sans_passive": "passive" not in "\n".join(lignes[i: i + 4]),
                }[cond]
                if ok:
                    alertes.append((code, grav, i + 1, l.strip()[:110], conseil))
    elif ext == ".java":
        en_boucle = lignes_en_boucle(lignes)
        par_requete = bool(re.search(r"@(Get|Post|Request)Mapping", texte))
        for i, l in enumerate(lignes):
            for code, grav, motif, cond, conseil in REGLES_JAVA:
                if not motif.search(l):
                    continue
                ok = {
                    "dans_boucle": en_boucle[i] and "+=" in l,
                    "par_requete": par_requete,
                    "toujours": True,
                    "pas_static": "static final" not in l and "static final" not in (lignes[i - 1] if i else "") and "/test/" not in str(chemin),
                }[cond]
                if ok:
                    alertes.append((code, grav, i + 1, l.strip()[:110], conseil))
    elif ext == ".css":
        infini = len(re.findall(r"\binfinite\b", texte))
        if infini and "prefers-reduced-motion" not in texte:
            alertes.append(("CS03", "moyenne", 1, f"{infini} animation(s) infinie(s)", "Ajouter @media (prefers-reduced-motion: reduce) qui les coupe."))
        for i, l in enumerate(lignes):
            for code, grav, motif, cond, conseil in REGLES_CSS:
                if motif.search(l):
                    alertes.append((code, grav, i + 1, l.strip()[:110], conseil))
            if re.search(r"@keyframes", l):
                bloc, prof = [], 0
                for l2 in lignes[i:]:  # corps exact du @keyframes
                    bloc.append(l2); prof += l2.count("{") - l2.count("}")
                    if prof <= 0 and "{" in "".join(bloc): break
                if re.search(r"(backdrop-)?filter\s*:", "\n".join(bloc)):
                    alertes.append(("CS01", "basse", i + 1, l.strip()[:110], "Filtre animé : coûteux sur grande surface, limiter durée/surface."))
    return [{"fichier": str(chemin), "ligne": n, "regle": c, "gravite": g, "extrait": e, "conseil": s} for c, g, n, e, s in alertes]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sortie_json = "--json" in sys.argv
    racines = [Path(a) for a in (args or ["."])]
    fichiers = []
    for r in racines:
        fichiers += [r] if r.is_file() else [p for p in r.rglob("*") if p.suffix in {".js", ".css", ".java"} and "node_modules" not in p.parts]
    resultats = [a for f in sorted(fichiers) for a in analyser_fichier(f)]
    if sortie_json:
        print(json.dumps(resultats, ensure_ascii=False, indent=2))
        return
    ordre = {"haute": 0, "moyenne": 1, "basse": 2}
    for a in sorted(resultats, key=lambda x: (ordre[x["gravite"]], x["fichier"], x["ligne"])):
        print(f"[{a['regle']}·{a['gravite']}] {a['fichier']}:{a['ligne']}\n    {a['extrait']}\n    → {a['conseil']}")
    print(f"\n{len(resultats)} alerte(s) sur {len(fichiers)} fichier(s).")


if __name__ == "__main__":
    main()
