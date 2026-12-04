package com.nuitinfo.musee.service;

import com.nuitinfo.musee.model.Oeuvre;
import com.nuitinfo.musee.repository.OeuvreRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OeuvreService {

    private final OeuvreRepository repository;
    /** GreenSkill JA03 : index par identifiant construit une fois (recherche O(1) au lieu d'un parcours par requête). */
    private final Map<String, Oeuvre> parId;

    public OeuvreService(OeuvreRepository repository) {
        this.repository = repository;
        this.parId = repository.findAll().stream().collect(Collectors.toUnmodifiableMap(Oeuvre::id, Function.identity()));
    }

    /** Toutes les œuvres, triées par année ; filtrées par époque si elle est donnée. */
    public List<Oeuvre> lister(String epoque) {
        return repository.findAll().stream()
                .filter(o -> epoque == null || o.epoque().equalsIgnoreCase(epoque))
                .sorted(Comparator.comparingInt(Oeuvre::annee))
                .toList();
    }

    public Optional<Oeuvre> trouver(String id) {
        return Optional.ofNullable(parId.get(id));
    }
}
