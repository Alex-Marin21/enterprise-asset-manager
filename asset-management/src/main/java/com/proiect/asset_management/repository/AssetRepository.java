package com.proiect.asset_management.repository;

import com.proiect.asset_management.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for {@link Asset} entity operations.
 * <p>
 * This interface extends {@link JpaRepository} to provide standard CRUD (Create, Read, Update, Delete)
 * operations out of the box. It acts as the abstraction layer over the database.
 * </p>
 *
 * @see JpaRepository
 */
@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {

    /**
     * Finds an asset by its unique serial number.
     * <p>
     * Spring Data JPA automatically generates the SQL query based on the method name.
     * </p>
     *
     * @param serialNumber The unique serial number of the asset.
     * @return An {@link Optional} containing the asset if found, or empty if not.
     */
    Optional<Asset> findBySerialNumber(String serialNumber);
}