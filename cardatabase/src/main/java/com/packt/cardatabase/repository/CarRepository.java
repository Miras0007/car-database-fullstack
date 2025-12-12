package com.packt.cardatabase.repository;

import com.packt.cardatabase.domain.Car;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CarRepository extends JpaRepository<Car, Long> {

}