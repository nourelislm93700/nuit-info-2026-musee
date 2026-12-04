package com.nuitinfo.musee;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Défi « curl-moi ça » : curl reçoit du texte de 80 colonnes, pas du HTML. */
@SpringBootTest
@AutoConfigureMockMvc
class TerminalTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void curlRecoitDuTexteDe80Colonnes() throws Exception {
        MvcResult r = mvc.perform(get("/").header("User-Agent", "curl/8.5.0").header("Accept", "*/*"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("text/plain"))
                .andReturn();
        String texte = r.getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertTrue(texte.contains("M U S É E"));
        assertTrue(!texte.contains("<html"));
        for (String ligne : texte.split("\n")) {
            assertTrue(ligne.codePointCount(0, ligne.length()) <= 80, "ligne trop longue : " + ligne);
        }
    }

    @Test
    void uneOeuvreInconnueRenvoie404EnTexte() throws Exception {
        mvc.perform(get("/oeuvre/nexiste-pas").header("User-Agent", "curl/8.5.0"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("text/plain"));
    }
}
