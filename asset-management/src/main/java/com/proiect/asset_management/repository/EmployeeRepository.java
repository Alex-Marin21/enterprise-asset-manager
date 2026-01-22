package com.proiect.asset_management.repository;

import com.proiect.asset_management.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for {@link Employee} entity operations.
 */
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    /**
     * Finds an employee by their unique email address.
     *
     * @param email The email address to search for.
     * @return An {@link Optional} containing the employee if found.
     */
    Optional<Employee> findByEmail(String email);
}