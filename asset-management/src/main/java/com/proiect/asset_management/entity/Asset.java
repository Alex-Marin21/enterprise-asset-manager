package com.proiect.asset_management.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Represents a physical asset (hardware/equipment) managed by the system.
 */
@Entity
@Table(name = "assets")
public class Asset {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "serial_number", unique = true, length = 100)
    private String serialNumber;

    @Column(length = 50)
    private String category;

    @Column(length = 20)
    private String status; // Valoarea default se pune in @PrePersist

    @Column(name = "price")
    private Double price;

    @Column(name = "purchase_date")
    private LocalDate purchaseDate;

    /**
     * The employee who owns this asset.
     * Relationship: Many Assets -> One Employee.
     */
    @ManyToOne
    @JoinColumn(name = "assigned_to_id")
    private Employee assignedTo;

    // --- CONSTRUCTOR ---
    public Asset() {
    }

    // --- LIFECYCLE CALLBACKS ---
    @PrePersist
    public void prePersist() {
        if (this.status == null || this.status.isEmpty()) {
            this.status = "AVAILABLE";
        }
        if (this.serialNumber != null) {
            this.serialNumber = this.serialNumber.toUpperCase();
        }
    }

    // --- GETTERS & SETTERS ---

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSerialNumber() {
        return serialNumber;
    }

    public void setSerialNumber(String serialNumber) {
        this.serialNumber = serialNumber;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public Employee getAssignedTo() {
        return assignedTo;
    }

    public void setAssignedTo(Employee assignedTo) {
        this.assignedTo = assignedTo;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }
}