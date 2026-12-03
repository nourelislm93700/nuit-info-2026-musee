package com.nuitinfo.musee.service;

import com.nuitinfo.musee.model.Oeuvre;
import com.nuitinfo.musee.repository.OeuvreRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class OeuvreService {

    private final OeuvreRepository repository;

    public OeuvreService(OeuvreRepository repository) {
        this.repository = repository;
    }

    /** Toutes les œuvres, triées par année ; filtrées par époque si elle est donnée. */
    public List<Oeuvre> lister(String epoque) {
        return repository.findAll().stream()
                .filter(o -> epoque == null || o.epoque().equalsIgnoreCase(epoque))
                .sorted(Comparator.comparingInt(Oeuvre::annee))
                .toList();
    }

    public Optional<Oeuvre> trouver(String id) {
        return repository.findAll().stream().filter(o -> o.id().equals(id)).findFirst();
    }
}
