package com.nuitinfo.musee.service;

import com.nuitinfo.musee.model.Question;
import com.nuitinfo.musee.repository.QuestionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class QuestionService {

    private final QuestionRepository repository;

    public QuestionService(QuestionRepository repository) {
        this.repository = repository;
    }

    /** Toutes les questions ; filtrées par époque si elle est donnée. Le front se charge de les mélanger. */
    public List<Question> lister(String epoque) {
        return repository.findAll().stream()
                .filter(q -> epoque == null || q.epoque().equalsIgnoreCase(epoque))
                .toList();
    }

    public Optional<Question> trouver(String id) {
        return repository.findAll().stream().filter(q -> q.id().equals(id)).findFirst();
    }
}
