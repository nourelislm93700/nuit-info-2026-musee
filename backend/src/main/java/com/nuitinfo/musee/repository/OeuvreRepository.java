package com.nuitinfo.musee.repository;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nuitinfo.musee.model.Oeuvre;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/** Lit les œuvres depuis src/main/resources/data/oeuvres.json. */
@Repository
public class OeuvreRepository {

    private final List<Oeuvre> oeuvres;

    public OeuvreRepository(ObjectMapper mapper) {
        try (InputStream in = new ClassPathResource("data/oeuvres.json").getInputStream()) {
            this.oeuvres = List.copyOf(mapper.readValue(in, new TypeReference<List<Oeuvre>>() {}));
        } catch (IOException e) {
            throw new UncheckedIOException("Impossible de lire data/oeuvres.json", e);
        }
    }

    public List<Oeuvre> findAll() {
        return oeuvres;
    }
}
