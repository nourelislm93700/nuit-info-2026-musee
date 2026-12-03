package com.nuitinfo.musee.controller;

import com.nuitinfo.musee.model.Oeuvre;
import com.nuitinfo.musee.service.OeuvreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/oeuvres")
public class OeuvreController {

    private final OeuvreService service;

    public OeuvreController(OeuvreService service) {
        this.service = service;
    }

    /** GET /api/oeuvres ou /api/oeuvres?epoque=passe|futur */
    @GetMapping
    public List<Oeuvre> lister(@RequestParam(required = false) String epoque) {
        return service.lister(epoque);
    }

    /** GET /api/oeuvres/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Oeuvre> trouver(@PathVariable String id) {
        return ResponseEntity.of(service.trouver(id));
    }
}
