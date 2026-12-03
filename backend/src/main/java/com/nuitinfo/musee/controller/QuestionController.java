package com.nuitinfo.musee.controller;

import com.nuitinfo.musee.model.Question;
import com.nuitinfo.musee.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Questions du duel contre MNÉMO. */
@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    private final QuestionService service;

    public QuestionController(QuestionService service) {
        this.service = service;
    }

    /** GET /api/questions ou /api/questions?epoque=passe|futur */
    @GetMapping
    public List<Question> lister(@RequestParam(required = false) String epoque) {
        return service.lister(epoque);
    }

    /** GET /api/questions/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Question> trouver(@PathVariable String id) {
        return ResponseEntity.of(service.trouver(id));
    }
}
