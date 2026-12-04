package com.nuitinfo.musee.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** Votes des visiteurs pour leurs œuvres préférées, partagés entre le site et le terminal (en mémoire). */
@Service
public class VoteService {

    private final Map<String, AtomicInteger> votes = new ConcurrentHashMap<>();

    /** Ajoute un vote et renvoie le nouveau total. */
    public int voter(String id) {
        return votes.computeIfAbsent(id, k -> new AtomicInteger()).incrementAndGet();
    }

    public int votes(String id) {
        AtomicInteger v = votes.get(id);
        return v == null ? 0 : v.get();
    }

    public Map<String, Integer> tous() {
        Map<String, Integer> copie = new TreeMap<>();
        votes.forEach((id, v) -> copie.put(id, v.get()));
        return copie;
    }
}
