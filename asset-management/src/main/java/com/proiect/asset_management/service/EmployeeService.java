package com.proiect.asset_management.service;

import com.proiect.asset_management.entity.Asset;
import com.proiect.asset_management.entity.Employee;
import com.proiect.asset_management.repository.AssetRepository;
import com.proiect.asset_management.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final AssetRepository assetRepository;

    // Injectăm și AssetRepository ca să putem elibera laptopurile
    public EmployeeService(EmployeeRepository employeeRepository, AssetRepository assetRepository) {
        this.employeeRepository = employeeRepository;
        this.assetRepository = assetRepository;
    }

    public List<Employee> findAllEmployees() {
        return employeeRepository.findAll();
    }

    public Employee saveEmployee(Employee employee) {
        if (employee.getEmail() != null) {
            employee.setEmail(employee.getEmail().toLowerCase());
        }
        return employeeRepository.save(employee);
    }

    public Optional<Employee> findEmployeeById(Long id) {
        return employeeRepository.findById(id);
    }

    // Ștergem angajatul, dar înainte eliberăm echipamentele
    public void deleteEmployee(Long employeeId) {
        List<Asset> allAssets = assetRepository.findAll();
        for (Asset asset : allAssets) {
            // Dacă echipamentul e la angajatul pe care vrem să-l ștergem
            if (asset.getAssignedTo() != null && asset.getAssignedTo().getId().equals(employeeId)) {
                asset.setAssignedTo(null); // Rupe legătura
                asset.setStatus("AVAILABLE"); // Îl face disponibil
                assetRepository.save(asset);
            }
        }
        employeeRepository.deleteById(employeeId);
    }

    public Employee updateEmployee(Long id, Employee employeeDetails) {
        return employeeRepository.findById(id).map(employee -> {
            employee.setFirstName(employeeDetails.getFirstName());
            employee.setLastName(employeeDetails.getLastName());
            employee.setEmail(employeeDetails.getEmail().toLowerCase());
            employee.setDepartment(employeeDetails.getDepartment());
            return employeeRepository.save(employee);
        }).orElseThrow(() -> new RuntimeException("Employee not found with id " + id));
    }
}