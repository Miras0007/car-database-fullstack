package com.packt.cardatabase;

import com.packt.cardatabase.domain.Car;
import com.packt.cardatabase.repository.CarRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class CardatabaseApplication {

	public static void main(String[] args) {
		SpringApplication.run(CardatabaseApplication.class, args);
	}

	@Bean
	CommandLineRunner runner(CarRepository carRepository) {
		return args -> {
			carRepository.save(new Car("Ford", "Mustang", "Red",
					"ABC-123", 2018, 30000));
			carRepository.save(new Car("Tesla", "Model 3", "White",
					"EV-999", 2021, 45000));
		};
	}
}