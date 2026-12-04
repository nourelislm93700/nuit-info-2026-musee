package com.nuitinfo.musee;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Défi « curl-moi ça » : chaque écran terminal tient sur 80 colonnes, sans HTML. */
@SpringBootTest
@AutoConfigureMockMvc
class TerminalTest {

    private static final String CURL = "curl/8.9.1";

    @Autowired
    private MockMvc mvc;

    private String curl(String chemin) throws Exception {
        byte[] corps = mvc.perform(get(chemin).header("User-Agent", CURL).header("Accept", "*/*"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_PLAIN))
                .andReturn().getResponse().getContentAsByteArray();
        return new String(corps, StandardCharsets.UTF_8);
    }

    private static void verifierEcran(String texte) {
        assertThat(texte).doesNotContain("<html", "<div", "<p>", "<body");
        for (String ligne : texte.split("[\r\n]")) {
            String visible = ligne.replaceAll("\u001B\\[[;\\d]*m", "");
            assertThat(visible.length()).as("ligne trop large : %s", visible).isLessThanOrEqualTo(80);
        }
    }

    @Test
    void accueilAvecNomProposEtCommandes() throws Exception {
        String accueil = curl("/");
        verifierEcran(accueil);
        assertThat(accueil).contains("Les réussites de l'Humanité", "COMMANDES", "/frise", "/salle/passe", "/vote");
    }

    @Test
    void tousLesEcransTiennentSur80Colonnes() throws Exception {
        for (String chemin : new String[]{"/aide", "/frise", "/salle/passe", "/salle/futur", "/oeuvre/fusee",
                "/oeuvre/fusion-reseau", "/visite", "/visite/1", "/visite/16", "/top", "/vote", "/voyage"}) {
            verifierEcran(curl(chemin));
        }
    }

    @Test
    void voteVisibleCoteTerminalEtCoteWeb() throws Exception {
        String reponse = mvc.perform(post("/vote").header("User-Agent", CURL)
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED).content("id=ocean"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        verifierEcran(reponse);
        assertThat(reponse).contains("L'océan guéri");

        mvc.perform(get("/api/votes")).andExpect(jsonPath("$.ocean").isNumber());
        assertThat(curl("/top")).contains("L'océan guéri");
    }

    @Test
    void cheminInconnuDonne404EnTexte() throws Exception {
        mvc.perform(get("/nimporte-quoi").header("User-Agent", CURL))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_PLAIN));
        mvc.perform(post("/vote").header("User-Agent", CURL)
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED).content("id=inconnue"))
                .andExpect(status().isNotFound());
    }

    @Test
    void navigateurGardeLeSiteHtml() throws Exception {
        mvc.perform(get("/api/oeuvres").header("User-Agent", CURL))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
        String page = mvc.perform(get("/index.html").header("User-Agent", "Mozilla/5.0").header("Accept", "text/html"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(page).contains("<html");
    }
}
