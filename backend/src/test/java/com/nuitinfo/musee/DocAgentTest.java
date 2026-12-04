package com.nuitinfo.musee;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.nuitinfo.musee.docagent.DocAgentTestAcces;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Tests du défi DocAgent qui n'appellent aucun modèle de langage (pas de clé, secours désactivé). */
class DocAgentTest {

    private final ObjectMapper mapper = new ObjectMapper();
    private final DocAgentTestAcces da = new DocAgentTestAcces(mapper);

    @Test
    void leRelecteurEcarteLesCorrectionsInventees() throws Exception {
        String texte = "Grace aux chercheurs, la particule a été trouvée.";
        JsonNode brut = mapper.readTree("""
                {"corrections":[
                  {"original":"Grace","suggestion":"Grâce"},
                  {"original":"texte absent du document","suggestion":"x"},
                  {"original":"Grace","suggestion":"Grâce"},
                  {"original":"trouvée","suggestion":"trouvée"}
                ]}""");
        JsonNode r = da.relecteur(texte, brut);
        assertEquals(1, r.path("corrections").size(), "seule la vraie correction est gardée");
        assertEquals("c1", r.path("corrections").path(0).path("id").asText());
        assertEquals(3, r.path("ecartees_auto").asInt());
    }

    @Test
    void laFicheRecoitUneEpoqueEtDetecteLesDoublons() throws Exception {
        ObjectNode r = (ObjectNode) mapper.readTree("""
                {"fiche":{"titre":"Le boson de Higgs","annee":2012,"cartel":"..."},"a_completer":[]}""");
        JsonNode f = da.completerFiche(r).path("fiche");
        assertEquals("boson-de-higgs", f.path("id").asText());
        assertEquals("passe", f.path("epoque").asText());
        assertEquals("higgs", f.path("doublon_de").asText());
    }

    @Test
    void uneAnneeHorsPeriodeEstSignalee() throws Exception {
        ObjectNode r = (ObjectNode) mapper.readTree("""
                {"fiche":{"titre":"Une invention","annee":1990},"a_completer":[]}""");
        JsonNode out = da.completerFiche(r);
        assertTrue(out.path("fiche").path("annee").isNull());
        assertFalse(out.path("a_completer").isEmpty());
    }

    @Test
    void leFuturCommenceApres2026() throws Exception {
        ObjectNode r = (ObjectNode) mapper.readTree("""
                {"fiche":{"titre":"Les villes-forêts de demain","annee":2041}}""");
        assertEquals("futur", da.completerFiche(r).path("fiche").path("epoque").asText());
    }

    @Test
    void leJsonEntoureDeTexteEstLu() throws Exception {
        assertEquals(42, da.lireJson("Voici :\n```json\n{\"a\": 42}\n```").path("a").asInt());
    }

    @Test
    void unTexteVideEstRefuse() {
        assertEquals(400, da.statutAnalyseTexteVide());
    }
}