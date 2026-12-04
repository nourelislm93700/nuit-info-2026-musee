package com.nuitinfo.musee.controller;

import com.nuitinfo.musee.service.OeuvreService;
import com.nuitinfo.musee.service.VoteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/votes")
public class VoteController {

    private final OeuvreService oeuvres;
    private final VoteService votes;

    public VoteController(OeuvreService oeuvres, VoteService votes) {
        this.oeuvres = oeuvres;
        this.votes = votes;
    }

    /** GET /api/votes : { "fusee": 3, ... } */
    @GetMapping
    public Map<String, Integer> lister() {
        return votes.tous();
    }

    /** POST /api/votes/{id} : ajoute un vote, renvoie { "id": ..., "votes": n } */
    @PostMapping("/{id}")
    public ResponseEntity<Map<String, Object>> voter(@PathVariable String id) {
        if (oeuvres.trouver(id).isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("id", id, "votes", votes.voter(id)));
    }
}
