package com.nuitinfo.musee.docagent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.nuitinfo.musee.repository.OeuvreRepository;
import com.nuitinfo.musee.service.OeuvreService;
import org.springframework.mock.web.MockHttpServletResponse;

import java.io.IOException;
import java.util.Map;
import java.util.function.Function;

/** Accès de test aux méthodes internes de DocAgent, sans Spring ni modèle de langage. */
public class DocAgentTestAcces {

    private final LlmClient llm;
    private final DocAgentService service;
    private final DocAgentController controleur;

    public DocAgentTestAcces(ObjectMapper mapper) {
        Map<String, String> reglages = Map.of("FALLBACK_ENABLED", "false", "LLM_RETRIES", "1");
        this.llm = new LlmClient((Function<String, String>) reglages::get, mapper);
        this.service = new DocAgentService(llm, new OeuvreService(new OeuvreRepository(mapper)), mapper);
        this.controleur = new DocAgentController(service, llm, mapper);
    }

    public JsonNode relecteur(String texte, JsonNode brut) { return service.relecteur(texte, brut, false); }

    public JsonNode completerFiche(ObjectNode r) { return service.completerFiche(r); }

    public JsonNode lireJson(String brut) throws IOException { return llm.lireJson(brut); }

    public int statutAnalyseTexteVide() {
        try {
            MockHttpServletResponse reponse = new MockHttpServletResponse();
            controleur.analyser(new ObjectMapper().readTree("{\"texte\":\"  \"}"), reponse);
            return reponse.getStatus();
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}