package com.nuitinfo.musee.repository;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nuitinfo.musee.model.Question;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/** Lit les questions du duel depuis src/main/resources/data/questions.json. */
@Repository
public class QuestionRepository {

    private final List<Question> questions;

    public QuestionRepository(ObjectMapper mapper) {
        try (InputStream in = new ClassPathResource("data/questions.json").getInputStream()) {
            this.questions = List.copyOf(mapper.readValue(in, new TypeReference<List<Question>>() {}));
        } catch (IOException e) {
            throw new UncheckedIOException("Impossible de lire data/questions.json", e);
        }
    }

    public List<Question> findAll() {
        return questions;
    }
}
