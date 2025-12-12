package com.packt.cardatabase.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.packt.cardatabase.domain.Car;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@SpringBootTest
class CarControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    // ObjectMapper создаём сами, без @Autowired
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }


    String obtainJwtToken() throws Exception {
        String loginJson = """
                {"username":"admin","password":"admin123"}
                """;

        MvcResult result = mockMvc.perform(
                        post("/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(loginJson)
                )
                .andExpect(status().isOk())
                .andReturn();

        String json = result.getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        JsonNode node = objectMapper.readTree(json);
        return node.get("token").asText();
    }

    @Test
    void getCars_shouldReturnOk_withValidToken() throws Exception {
        String token = obtainJwtToken();

        mockMvc.perform(
                        get("/api/cars")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk());
    }

    @Test
    void addCar_shouldCreateCar_withValidToken() throws Exception {
        String token = obtainJwtToken();

        Car car = new Car();
        car.setBrand("Lada");
        car.setModel("Vesta");
        car.setColor("Black");
        car.setRegistrationNumber("TEST-123");
        car.setModelYear(2020);
        car.setPrice(10_000);

        String body = objectMapper.writeValueAsString(car);

        mockMvc.perform(
                        post("/api/cars")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(body)
                )
                .andExpect(status().isOk());

        // маленькая проверка, что ответ содержит нашу машинку
        MvcResult result = mockMvc.perform(
                        get("/api/cars")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        assertThat(responseBody).contains("Lada");
    }
}